package br.com.controlecontas.controller;

import br.com.controlecontas.model.Bill;
import br.com.controlecontas.model.BillStatus;
import br.com.controlecontas.service.BillService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;
import java.math.BigDecimal;

@RestController
@RequestMapping("/api/bills")
public class BillController {

    private final BillService billService;

    public BillController(BillService billService) {
        this.billService = billService;
    }

    public record LaunchRequest(int year, int month) {
    }

    public record UpdateAmountRequest(BigDecimal amount) {
    }

    @GetMapping
    public List<Bill> list(@RequestParam(required = false) BillStatus status) {
        if (status != null) {
            return billService.listByStatus(status);
        }
        return billService.listAll();
    }

    @GetMapping("/period")
    public List<Bill> listByPeriod(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {
        return billService.listByPeriod(start, end);
    }

    @GetMapping("/{id}")
    public Bill findById(@PathVariable Long id) {
        return billService.findById(id);
    }

    @PostMapping
    public ResponseEntity<Bill> create(@RequestBody Bill bill) {
        Bill created = billService.create(bill);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PatchMapping("/{id}/amount")
    public Bill updateAmount(
        @PathVariable Long id,
        @RequestBody UpdateAmountRequest request) {

        return billService.updateAmount(id, request.amount());
    }

    @PatchMapping("/{id}/pay")
    public Bill markAsPaid(
            @PathVariable Long id,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate paidDate) {
        return billService.markAsPaid(id, paidDate);
    }

    @PatchMapping("/{id}/reopen")
    public Bill reopen(@PathVariable Long id) {
        return billService.reopen(id);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        billService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/launch-next-month")
    public ResponseEntity<List<Bill>> launchNextMonth(@RequestBody LaunchRequest request) {
        List<Bill> created = billService.launchNextMonth(request.year(), request.month());
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }
}