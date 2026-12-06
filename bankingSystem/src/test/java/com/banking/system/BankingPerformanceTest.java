package com.banking.system;


import com.banking.system.entity.Account;
import com.banking.system.entity.Customer;
import com.banking.system.repository.AccountRepository;
import com.banking.system.repository.CustomerRepository;
import com.banking.system.service.AccountService;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.math.BigDecimal;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

@SpringBootTest
public class BankingPerformanceTest {

    @Autowired
    private AccountService accountService;

    @Autowired
    private AccountRepository accountRepository;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private static final int TOTAL_TRANSACTIONS=50_000;

    private static final int DEPOSIT_COUNT=20_000;
    private static final int WITHDRAWAL_COUNT=15_000;
    private static final int TRANSFER_COUNT = 15_000;
    private static final String TEST_PIN = "123456";
    private static final int BATCH_SIZE=500;

    private record PerformanceTransaction(String type,Long accountId,Long receiverAccountId,String transactionId,BigDecimal amount){

    }

    private record PerformanceResult(int threads, int total, int successful, int failed, long timeTakenMs, double attemptedTps, double successfulTps){

    }

    private List<PerformanceTransaction> createTransactionWorkload(List<Account> accounts,String runId){

        List<PerformanceTransaction> transactions = new ArrayList<>(TOTAL_TRANSACTIONS);
        BigDecimal amount = new BigDecimal("10.00");

        for(int i=0;i<DEPOSIT_COUNT;i++){
            Account account = accounts.get(i%accounts.size());

            transactions.add(new PerformanceTransaction("DEPOSIT",account.getId(),null,"PERFORMANCE-"+ runId + "-DEP-" + i, amount));
        }

        for(int i=0;i<WITHDRAWAL_COUNT;i++){
            Account account = accounts.get(i%accounts.size());

            transactions.add(new PerformanceTransaction("WITHDRAWAL",account.getId(),null,"PERFORMANCE-"+ runId + "-WITH-" + i, amount));
        }

        for(int i=0;i<TRANSFER_COUNT;i++){

            Account sender = accounts.get(i%accounts.size());
            Account receiver = accounts.get((i+1)%accounts.size());

            transactions.add(new PerformanceTransaction("TRANSFER",sender.getId(),receiver.getId(),"PERFORMANCE-"+ runId + "-TRANS-" + i, amount));
        }

        Collections.shuffle(transactions,new Random(42));

        System.out.println("Generated " + transactions.size() + " transactions for run " + runId);

        return transactions;
    }

    private boolean processTransaction(PerformanceTransaction transaction, ConcurrentHashMap<String, AtomicInteger> failureReasons){

        try{
            switch(transaction.type()){

                case "DEPOSIT":
                    accountService.deposit(transaction.accountId(),transaction.transactionId(),transaction.amount(),TEST_PIN);
                    break;

                case "WITHDRAWAL":
                    accountService.withdrawal(transaction.accountId(),transaction.transactionId(),transaction.amount(),TEST_PIN);
                    break;

                case "TRANSFER":
                    accountService.transfer(transaction.transactionId(),transaction.accountId(),transaction.receiverAccountId(),transaction.amount(),TEST_PIN);
                    break;

                default:
                    throw new IllegalArgumentException("Invalid transaction type");
            }

            return true;
        }catch(Exception e){

            String reason = e.getClass().getSimpleName();
            failureReasons.computeIfAbsent(reason,key-> new AtomicInteger(0)).incrementAndGet();
            return false;
        }
    }

    private PerformanceResult executeTransactions(List<PerformanceTransaction> transactions,int threadCount) throws InterruptedException, ExecutionException {

        ThreadPoolExecutor executor = createExecutor(threadCount);
        int successful = 0;
        int failed = 0;

        ConcurrentHashMap<String,AtomicInteger> failureReasons = new ConcurrentHashMap<>();

        long startTime = System.nanoTime();

        try{

            for(int i=0;i< transactions.size();i+=BATCH_SIZE){
                int end = Math.min(i+BATCH_SIZE , transactions.size());

                List<PerformanceTransaction> batch = transactions.subList(i,end);

                List<Callable<Boolean>> tasks = new ArrayList<>();

                for(PerformanceTransaction transaction: batch){
                    tasks.add(() -> processTransaction(transaction,failureReasons));
                }

                List<Future<Boolean>> results = executor.invokeAll(tasks);

                for(Future<Boolean> res : results){

                        if(res.get()){
                            successful++;
                        }else{
                            failed++;
                        }
                    }
                System.out.println("Threads: " + threadCount + " | Completed: " + end + "/" + transactions.size());
                    }

        }finally {
            executor.shutdown();

            if(!executor.awaitTermination(1, TimeUnit.HOURS)){
                executor.shutdownNow();

                throw new RuntimeException("BenchMark timed out");
            }
        }
        long endTime = System.nanoTime();
        long elapsedNanos = endTime - startTime;
        long timeTakenMs = TimeUnit.NANOSECONDS.toMillis(elapsedNanos);

        double seconds = elapsedNanos/1_000_000_000.0;

        double attemptedTps = seconds>0 ? transactions.size()/seconds:0;

        double successfulTps = seconds>0 ? successful/seconds:0;

        System.out.println("\n----- RUN RESULTS -----");

        System.out.println("Worker Threads: " + threadCount);
        System.out.println("Total Transactions: " + transactions.size());
        System.out.println("Successful: " + successful);
        System.out.println("Failed: " + failed);
        System.out.println("Execution Time: " + timeTakenMs + " ms");

        System.out.printf(Locale.ROOT,"Attempted TPS: %.2f%n", attemptedTps);

        System.out.printf(Locale.ROOT,"Successful TPS: %.2f%n", successfulTps);

        if (!failureReasons.isEmpty()) {
            System.out.println("\nFailure Reasons:");
            failureReasons.forEach((reason, count) ->
                    System.out.println(reason + ": " + count.get())
            );
        }

        System.out.println("=================================\n");

        if (successful + failed != transactions.size()) {
            throw new IllegalStateException("Transaction count mismatch");
        }

        return new PerformanceResult(threadCount, transactions.size(), successful, failed, timeTakenMs, attemptedTps,successfulTps);
    }

    private ThreadPoolExecutor createExecutor(int threadCount){

        return new ThreadPoolExecutor(threadCount, threadCount,0L, TimeUnit.MILLISECONDS, new ArrayBlockingQueue<>(BATCH_SIZE));
    }

    @Test
    void testBankingPerformance() throws InterruptedException, ExecutionException {

        System.out.println("\n=====================");
        System.out.println("BANKING PERFORMANCE TEST STARTED");
        System.out.println("Total transactions: " + TOTAL_TRANSACTIONS);
        System.out.println("=======================\n");

        int[] threadCounts = {20};

        List<PerformanceResult> allResults = new ArrayList<>();

        for(int threads: threadCounts){
            System.out.println("\n=====================");
            System.out.println("STARTING RUN WITH " + threads + " THREADS");
            System.out.println("=======================\n");

            String runId = UUID.randomUUID().toString().substring(0,8);

            List<Account> accounts = createTestAccounts();
            List<PerformanceTransaction> transactions = createTransactionWorkload(accounts, runId);

            PerformanceResult result = executeTransactions(transactions, threads);

            allResults.add(result);
        }
        System.out.println("\n=====================");
        System.out.println("FINAL PERFORMANCE COMPARISON");
        System.out.println("=======================\n");

        System.out.printf(  "%-12s %-12s %-12s %-12s %-15s %-15s %-15s%n", "Threads", "Total", "Success", "Failed", "Time(ms)", "AttempedTPS","SuccessfulTPS");

        for(PerformanceResult result: allResults){
            System.out.printf("%-12d %-12d %-12d %-12d %-15d %-15.2f %-15.2f%n",result.threads(),result.total(),result.successful(),result.failed(),result.timeTakenMs(),result.attemptedTps(),result.successfulTps());
        }
    }

    private List<Account> createTestAccounts(){
        String phoneNumber = "9" + String.format(Locale.ROOT, "%09d",
                ThreadLocalRandom.current().nextInt(1_000_000_000)
        );
        Customer customer = new Customer("Test Customer", phoneNumber);

        customer.setPinHash(passwordEncoder.encode(TEST_PIN));
        customer.setActivated(true);

        customer = customerRepository.saveAndFlush(customer);

        List<Account> accounts = new ArrayList<>();

        for (int i = 1; i <= 100; i++) {

            String accountNumber = "PERFORMANCE-" + UUID.randomUUID();

            Account account = new Account(accountNumber, new BigDecimal("100000.00"), "ACTIVE");

            account.setCustomer(customer);
            accounts.add(accountRepository.saveAndFlush(account));
        }

        System.out.println("Created " + accounts.size() + " performance test accounts");

        return accounts;
    }
    @Test
    void checkPerformanceDatabaseConnection() {
        System.out.println("Accounts in performance database: " + accountRepository.count());
    }
}
