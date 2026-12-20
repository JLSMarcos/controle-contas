# Controle de Contas

Aplicação para cadastrar contas a pagar, acompanhar vencimentos, confirmar pagamentos e lançar recorrências mensais.

## Executar localmente

Com Java 21 e Maven instalados, abra a pasta que contém o pom.xml e execute

```sh
mvn spring-boot:run -Dspring-boot.run.arguments=--server.address=127.0.0.1
```

Abra [a aplicação local](http://127.0.0.1:8080). O H2 grava os dados em `data/`. Quando o banco está vazio, a inicialização insere exemplos. Use apenas em ambiente local enquanto a API estiver sem autenticação.

## Desenvolvimento

O backend usa Spring Boot e Spring Data JPA. A interface em HTML, CSS e JavaScript fica em `src/main/resources/static`.

Consulte o [quadro de cards](CARDS.md) para acompanhar problemas, melhorias e decisões.
