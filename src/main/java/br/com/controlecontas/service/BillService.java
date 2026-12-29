package br.com.controlecontas.service;

import br.com.controlecontas.config.ResourceNotFoundException;
import br.com.controlecontas.model.Bill;
import br.com.controlecontas.model.BillStatus;
import br.com.controlecontas.repository.BillRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.math.BigDecimal;

@Service
public class BillService {

    private final BillRepository billRepository;

    public BillService(BillRepository billRepository) {
        this.billRepository = billRepository;
    }

    public List<Bill> listAll() {
        return billRepository.findAll();
    }

    public List<Bill> listByStatus(BillStatus status) {
        return billRepository.findByStatusOrderByDueDateAsc(status);
    }

    public List<Bill> listByPeriod(LocalDate start, LocalDate end) {
        if (start == null || end == null) {
            throw new IllegalArgumentException("Datas inicial e final são obrigatórias");
        }
        if (start.isAfter(end)) {
            throw new IllegalArgumentException("Data inicial não pode ser maior que a final");
        }
        return billRepository.findByDueDateBetweenOrderByDueDateAsc(start, end);
    }

    public Bill findById(Long id) {
        Long safeId = Objects.requireNonNull(id, "ID da conta é obrigatório");
        return billRepository.findById(safeId)
                .orElseThrow(() -> new ResourceNotFoundException("Conta não encontrada: " + safeId));
    }

    @Transactional
    public Bill create(Bill bill) {
        validateBill(bill);
        bill.setId(null);
        if (bill.getStatus() == null) {
            bill.setStatus(BillStatus.PENDING);
        }
        if (bill.isRecurring() && bill.getDueDay() == null && bill.getDueDate() != null) {
            bill.setDueDay(bill.getDueDate().getDayOfMonth());
        }
        return billRepository.save(bill);
    }

    @Transactional
    public Bill updateAmount(Long id, BigDecimal amount) {
        Bill bill = findById(id);

        if (bill.getStatus() != BillStatus.PENDING) {
            throw new IllegalStateException(
                "Somente contas pendentes podem ser editadas"
            );
        }

        bill.setAmount(amount);

        return billRepository.save(bill);
    }

    @Transactional
    public Bill markAsPaid(Long id, LocalDate paidDate) {
        Bill bill = findById(id);
        if (bill.getStatus() == BillStatus.PAID) {
            throw new IllegalStateException("Conta já está paga");
        }

        LocalDate today = LocalDate.now();
        LocalDate paymentDate = paidDate != null ? paidDate : today;

        if (paymentDate.isAfter(today)) {
            throw new IllegalArgumentException(
                "A data de pagamento não pode ser futura"
            );

        }

        bill.setStatus(BillStatus.PAID);
        bill.setPaidDate(paymentDate);

        return billRepository.save(bill);
    }

    @Transactional
    public Bill reopen(Long id) {
        Bill bill = findById(id);
        bill.setStatus(BillStatus.PENDING);
        bill.setPaidDate(null);
        return billRepository.save(bill);
    }

    @Transactional
    public void delete(Long id) {
        Bill bill = findById(id);

        if (bill.getStatus() != BillStatus.PENDING) {
            throw new IllegalStateException(
                "Somente contas pendentes podem ser excluídas"
            );
        }
        billRepository.delete(Objects.requireNonNull(bill));
    }

    @Transactional
    public List<Bill> launchNextMonth(int year, int month) {
        if (month < 1 || month > 12) {
            throw new IllegalArgumentException("Mês deve estar entre 1 e 12");
        }
        YearMonth targetMonth = YearMonth.of(year, month);
        List<Bill> created = new ArrayList<>();

        for (Bill template : billRepository.findByRecurringTrue()) {
            if (template.getDueDay() == null) continue;
            int day = Math.min(template.getDueDay(), targetMonth.lengthOfMonth());
            LocalDate dueDate = targetMonth.atDay(day);

            if (!billRepository.existsByDescriptionAndDueDate(template.getDescription(), dueDate)) {
                if (!billRepository.existsByDescriptionAndDueDate(template.getDescription(), dueDate)) {
                Bill copy = Objects.requireNonNull(template.copyFor(dueDate));
                created.add(billRepository.save(copy));
            }
            }
        }
        return created;
    }

    private void validateBill(Bill bill) {
        if (bill == null) {
            throw new IllegalArgumentException("Dados da conta são obrigatórios");
        }
        if (bill.getDescription() == null || bill.getDescription().isBlank()) {
            throw new IllegalArgumentException("Descrição é obrigatória");
        }
        if (bill.getCategory() == null || bill.getCategory().isBlank()) {
            throw new IllegalArgumentException("Categoria é obrigatória");
        }
        // amount == null é permitido para contas "valor a informar"; se informado, deve ser > 0.
        if (bill.getAmount() != null && bill.getAmount().signum() <= 0) {
            throw new IllegalArgumentException("Valor deve ser maior que zero");
        }
        if (bill.getDueDate() == null && !bill.isRecurring()) {
            throw new IllegalArgumentException("Data de vencimento é obrigatória");
        }
    }
}