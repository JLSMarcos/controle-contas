package br.com.controlecontas.repository;

import br.com.controlecontas.model.Bill;
import br.com.controlecontas.model.BillStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface BillRepository extends JpaRepository<Bill, Long> {

    List<Bill> findByStatusOrderByDueDateAsc(BillStatus status);

    List<Bill> findByDueDateBetweenOrderByDueDateAsc(LocalDate start, LocalDate end);

    List<Bill> findByRecurringTrue();

    boolean existsByDescriptionAndDueDate(String description, LocalDate dueDate);
}