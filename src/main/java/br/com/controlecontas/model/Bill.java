package br.com.controlecontas.model;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "bills")
public class Bill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String description;
    private String category;
    private BigDecimal amount; // null = "valor a informar"
    private LocalDate dueDate;
    private LocalDate paidDate;

    @Enumerated(EnumType.STRING)
    private BillStatus status = BillStatus.PENDING;

    private boolean recurring;
    private Integer dueDay;
    private String note = "";

    public Bill() {
    }

    public Bill(String description, String category, BigDecimal amount, LocalDate dueDate,
                BillStatus status, boolean recurring, Integer dueDay, String note) {
        this.description = description;
        this.category = category;
        this.amount = amount;
        this.dueDate = dueDate;
        this.status = status == null ? BillStatus.PENDING : status;
        this.recurring = recurring;
        this.dueDay = dueDay;
        this.note = note == null ? "" : note;
    }

    public Bill copyFor(LocalDate newDueDate) {
        return new Bill(description, category, amount, newDueDate,
                BillStatus.PENDING, recurring, dueDay, note);
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }

    public LocalDate getDueDate() { return dueDate; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }

    public LocalDate getPaidDate() { return paidDate; }
    public void setPaidDate(LocalDate paidDate) { this.paidDate = paidDate; }

    public BillStatus getStatus() { return status; }
    public void setStatus(BillStatus status) { this.status = status; }

    public boolean isRecurring() { return recurring; }
    public void setRecurring(boolean recurring) { this.recurring = recurring; }

    public Integer getDueDay() { return dueDay; }
    public void setDueDay(Integer dueDay) { this.dueDay = dueDay; }

    public String getNote() { return note; }
    public void setNote(String note) { this.note = note == null ? "" : note; }
}