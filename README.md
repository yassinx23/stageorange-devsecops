# StageOrange : chaîne CI/CD DevSecOps

Un `git push` sur `main` compile, teste, analyse, publie et déploie l'application, sans intervention manuelle.

Projet réalisé pendant mon stage chez Orange Tunisie (30 juin au 30 août 2026), finalisé en septembre 2026. L'application est un portail de démonstration : ses services, ses offres et ses demandes sont fictifs.

## Résultat

| Mesure | Valeur |
|---|---|
| Pipeline final (n° 124) | 7 jobs réussis sur 7, en 29 min 14 s |
| Job de déploiement | 1 min 36 s |
| Tests JUnit | 13 réussis |
| Couverture | 94,5 % |
| Vulnérabilités hautes et critiques du backend | de 31 à 3 |

> **Pourquoi les pipelines sont en échec sur gitlab.com :** ce dépôt est une copie publique. Les jobs visent un runner et des machines virtuelles privés, que gitlab.com ne peut pas joindre. Les exécutions réussies ont eu lieu sur l'instance GitLab CE du stage.

## Architecture

```mermaid
flowchart LR
  dev[git push] --> vm1
  subgraph vm1[VM1]
    gitlab[GitLab CE et Registry]
  end
  subgraph vm2[VM2]
    ci[Runner, SonarQube, Trivy, Ansible]
  end
  subgraph vm3[VM3 : production]
    nginx[Nginx et Angular] --> api[Spring Boot]
    prom[Prometheus] --> api
    graf[Grafana] --> prom
  end
  vm1 --> vm2
  vm2 -->|images Docker| vm1
  vm2 -->|SSH| vm3
```

## Le pipeline

| Stage | Ce qu'il fait | Bloquant |
|---|---|---|
| `build` | Compile le backend avec Maven | Oui |
| `sonar` | Lance les tests et JaCoCo, puis attend le verdict de la Quality Gate SonarQube | Oui |
| `docker` | Construit les images backend et frontend (Docker-in-Docker), puis les pousse dans le Registry | Oui |
| `security` | Cherche les vulnérabilités hautes et critiques avec Trivy | Non, il alerte seulement |
| `deploy` | Ansible récupère les images sur VM3, relance l'application et affiche l'état des conteneurs | Oui |

## Lancer l'application en local

Prérequis : Java 17 ou plus, Maven et Docker.

```bash
# 1. Compiler le backend et lancer les tests
mvn clean verify

# 2. Construire les images
docker build -t stageorange-backend .
docker build -t stageorange-frontend ./frontend

# 3. Lancer les deux conteneurs sur le même réseau
docker network create stageorange
docker run -d --name stageorange-backend --network stageorange -p 8081:8081 stageorange-backend
docker run -d --name stageorange-frontend --network stageorange -p 8080:80 stageorange-frontend
```

Le portail répond sur `http://localhost:8080`. Le fichier `docker-compose.yml` sert à la production : il pointe vers le Registry privé du stage.

## API

| Méthode | Chemin | Rôle |
|---|---|---|
| GET | `/api/services` | Liste des services |
| GET | `/api/offers` | Liste des offres |
| POST | `/api/requests` | Création d'une demande, avec validation |
| GET | `/health` | État du backend |
| GET | `/actuator/prometheus` | Métriques pour Prometheus |

## Secrets

Aucun secret n'est écrit dans le code. Le jeton SonarQube (`SONAR_TOKEN`) et la clé SSH de déploiement (`SSH_PRIVATE_KEY_B64`) sont des variables CI/CD.

## Limites connues

- Les images portent des tags fixes. Un tag par commit permettrait un retour arrière rapide.
- Trivy n'arrête pas le pipeline.
- Le Registry du stage fonctionne en HTTP. Il lui faut HTTPS.
- Les caches Maven et Trivy ne sont pas réutilisés, ce qui allonge le pipeline.

## Technologies

Java 17, Spring Boot 3.5, Angular 20, Nginx, Docker, GitLab CI/CD, SonarQube, Trivy, Ansible, Prometheus, Grafana.

## Auteur

Yassin Ben Ali, élève ingénieur Cloud Computing à ESPRIT. [LinkedIn](https://www.linkedin.com/in/yassin-ben-ali-65b8681b7)
