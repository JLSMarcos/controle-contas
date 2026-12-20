package br.com.controlecontas.config;

import br.com.controlecontas.model.Bill;
import br.com.controlecontas.model.BillStatus;
import br.com.controlecontas.repository.BillRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Objects;

@Configuration
public class SeedConfig {

    @Bean
    CommandLineRunner seed(BillRepository repository) {
        return args -> {
            if (repository.count() > 0) return;

            

            List<Bill> seeds = Objects.requireNonNull(List.of(
            new Bill("Parcela da moto", "Transporte", new BigDecimal("100.01"),
                    LocalDate.of(2026, 12, 20), BillStatus.PENDING, true, 20, ""),
            new Bill("Internet (débito automático)", "Casa", new BigDecimal("20.00"),
                    LocalDate.of(2026, 12, 21), BillStatus.PENDING, false, null,
                    "Débito automático: só conferir saldo"),
            new Bill("Energia elétrica", "Casa", new BigDecimal("50."),
                    LocalDate.of(2026, 12, 9), BillStatus.PAID, false, null, ""),
            new Bill("Fatura do cartão", "Cartão", null, null,
                    BillStatus.PENDING, true, 8, "Valor a informar")
            ));
            repository.saveAll(seeds);
        };
    }
}