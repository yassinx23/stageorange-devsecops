# Orange Tunisia Service Portal

Application web minimaliste developpee dans le cadre d'un projet de stage DevSecOps chez Orange Tunisie.

L'objectif est de fournir une base Spring Boot simple, propre et facile a expliquer avant d'ajouter progressivement les elements DevSecOps comme CI/CD, analyse de qualite, securite ou conteneurisation.

## Technologies

- Java 17
- Spring Boot 3.x
- Maven
- Spring Web
- JUnit 5 / Spring Boot Test

## Architecture

```text
src/main/java/com/orange/stage/
├── controller
├── service
└── model
```

- `controller` expose les endpoints REST.
- `service` contient la logique applicative simple et les donnees fictives.
- `model` contient les objets retournes en JSON.

## Configuration

L'application utilise le port `8080`.

```properties
spring.application.name=orange-service-portal
server.port=8080
```

## Endpoints

### GET /

Retourne les informations generales de l'application.

```json
{
  "company": "Orange Tunisie",
  "application": "Orange Tunisia Service Portal",
  "status": "UP",
  "version": "1.0.0"
}
```

### GET /health

Retourne l'etat de l'application.

```json
{
  "status": "UP"
}
```

### GET /api/services

Retourne une liste de services fictifs :

- Mobile
- Internet
- 4G/5G

Chaque service contient un nom et un statut.

### GET /api/offers

Retourne quelques offres fictives simples.

Important : les offres et donnees Orange presentes dans cette application sont fictives. Elles sont uniquement utilisees pour les besoins du projet de stage et ne representent pas des offres commerciales reelles d'Orange Tunisie.

## Lancement local

```bash
mvn spring-boot:run
```

L'application sera disponible sur :

```text
http://localhost:8080
```

## Tests

Lancer les tests automatises :

```bash
mvn test
```

Construire le package Maven :

```bash
mvn package
```

## Notes

- Aucun Dockerfile n'est encore cree.
- Aucune configuration CI/CD n'est encore ajoutee.
- Aucune configuration SonarQube ou Trivy n'est encore ajoutee.
- Le fichier `.gitlab-ci.yml` existant n'est pas modifie.
