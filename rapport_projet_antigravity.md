# Rapport de Projet : Antigravity
## Plateforme Intelligente de Gestion et de Suivi des Incidents

---

### Introduction Générale

Dans le paysage contemporain de la transformation digitale, la disponibilité continue des infrastructures informatiques et la résolution rapide des anomalies matérielles ou logicielles constituent des piliers indispensables de l'efficacité opérationnelle d'une entreprise. L'application **Antigravity** a été conçue pour répondre à ces impératifs majeurs en proposant une plateforme moderne de gestion et de suivi des incidents informatiques.

L'objectif de cette solution web et mobile est de rationaliser le cycle de vie complet des tickets d'assistance, depuis leur signalement initial par les collaborateurs jusqu'à leur clôture finale par les équipes techniques. En intégrant un assistant virtuel doté d'intelligence artificielle pour le support de premier niveau et un tableau de bord analytique complet, **Antigravity** vise à désengorger les équipes de support tout en améliorant l'expérience utilisateur globale.

---

### Section 1 : Contexte et Objectifs du Projet Antigravity

#### 1.1 Le Contexte
La gestion traditionnelle du support informatique au sein des grandes structures fait souvent face à plusieurs défis :
* **Surcharge des équipes de support** par des requêtes répétitives et à faible valeur ajoutée (réinitialisation de mot de passe, connexions VPN de base, problèmes d'impression simples).
* **Manque de visibilité en temps réel** pour les demandeurs sur le statut d'avancement de leurs incidents.
* **Difficulté d'attribution et de suivi** des interventions pour les techniciens de maintenance.
* **Absence d'outils statistiques centralisés** permettant aux administrateurs d'analyser les pannes récurrentes afin de mettre en place des actions préventives.

#### 1.2 Les Objectifs Stratégiques
Pour pallier ces difficultés, le projet **Antigravity** s'articule autour de quatre objectifs clés :

1. **Automatisation du premier niveau de support (L1) :** Mettre à disposition un agent conversationnel intelligent capable d'interagir en langage naturel pour fournir des pré-diagnostics précis et guider l'utilisateur vers des procédures d'auto-résolution.
2. **Fluidification de la communication :** Centraliser l'ensemble des interactions (demandes, commentaires, notifications instantanées) sur une interface unique, assurant une transparence totale du statut des incidents.
3. **Optimisation opérationnelle (L2/L3) :** Faciliter la planification des interventions techniques grâce à un calendrier intégré et un système d'assignation automatisé ou manuel des tickets aux techniciens qualifiés.
4. **Gouvernance et Analytics :** Permettre le pilotage du parc informatique et l'évaluation de l'efficacité du support grâce à des métriques précises (temps moyen de résolution, taux d'incidents par type d'équipement).

---

### Section 2 : Architecture Technique et Choix Technologiques

Afin de garantir flexibilité, scalabilité et performance, l'application **Antigravity** s'appuie sur une architecture découplée et moderne (approche API-first) combinant les technologies les plus robustes du marché.

```mermaid
graph TD
    subgraph Frontend [Client Web - Angular]
        UI[Interface Utilisateur UI]
        Charts[Chart.js / ng2-charts]
        SupaClient[Supabase Client JS]
    end

    subgraph Backend [Services Applicatifs]
        API_AI[Serveur FastAPI - Python Proxy]
        SupaAuth[Supabase Auth & RLS]
    end

    subgraph External [Services Externes]
        Groq[API Groq - Llama-3.3-70b-versatile]
        Postgres[(Base de données PostgreSQL)]
    end

    UI --> SupaClient
    SupaClient --> SupaAuth
    SupaAuth --> Postgres
    UI --> API_AI
    API_AI --> Groq
```

#### 2.1 Le Frontend (Interface Utilisateur)
* **Angular 21 :** Choisi pour sa structure stricte et orientée composants, Angular offre un cadre robuste pour le développement d'applications d'entreprise (Enterprise-grade). L'utilisation de TypeScript garantit un typage statique fort, limitant considérablement les erreurs d'exécution.
* **Tailwind CSS v4 :** Ce framework utilitaire permet de concevoir des interfaces sur mesure, réactives et hautement optimisées en termes de performances CSS, assurant une expérience mobile et web de premier ordre sans surcharger le navigateur.
* **Lucide Angular :** Fournit un jeu d'icônes vectorielles modernes et légères pour une navigation intuitive.
* **Chart.js & ng2-charts :** Utilisés pour la représentation graphique dynamique des métriques du support (évolution des incidents, répartition par technicien et catégorie).

#### 2.2 Le Backend (Logique Métier et Intelligence Artificielle)
* **FastAPI (Python) :** Ce framework ultra-performant gère la passerelle d'intelligence artificielle. Il sert de proxy sécurisé pour interagir avec le modèle de langage externe, garantissant des temps de réponse extrêmement courts grâce à son architecture asynchrone native.
* **Groq API Client (Llama 3.3 70B) :** Utilisé pour propulser l'assistant intelligent. Le modèle est configuré pour agir en expert de premier niveau, aidant à la résolution rapide sans intervention humaine initiale.

#### 2.3 Base de Données et Backend-as-a-Service (BaaS)
* **Supabase (PostgreSQL) :** Plutôt que de développer et de maintenir un backend lourd de gestion de base de données, Supabase est utilisé pour administrer la base relationnelle PostgreSQL. Cela permet d'exploiter la puissance des requêtes relationnelles, des jointures et de bénéficier d'une couche d'authentification robuste clé en main.

---

### Section 3 : Analyse Fonctionnelle et Profils Utilisateurs

L'application **Antigravity** implémente un contrôle d'accès basé sur les rôles (RBAC). Chaque profil utilisateur possède un périmètre d'action précis.

#### 3.1 Diagramme de Cas d'Utilisation Global (PlantUML)

```plantuml
@startuml DiagrammeCasUtilisation_V3

skinparam actorStyle awesome
skinparam backgroundColor #FAFAFA
skinparam defaultFontName Arial
skinparam defaultFontSize 12

skinparam usecase {
  BackgroundColor #E8F5E9
  BorderColor #2E7D32
  ArrowColor #1565C0
  FontSize 11
}
skinparam actor {
  BackgroundColor #E3F2FD
  BorderColor #1565C0
  FontSize 12
  FontStyle bold
}
skinparam package {
  BackgroundColor #FFFDE7
  BorderColor #F57F17
  FontSize 12
  FontStyle bold
}

left to right direction

' ══════════════════════════════════════════
' ACTEURS
' ══════════════════════════════════════════
actor "Demandeur" as D
actor "Technicien" as T
actor "Administrateur" as A
actor "Groq API\n(Llama 3.3)" as IA

' ══════════════════════════════════════════
' SYSTÈME
' ══════════════════════════════════════════
rectangle "Plateforme OCP — Gestion des Incidents" {

  ' ─── Authentification ───────────────────
  package "Authentification" {
    usecase "Se connecter (JWT)" as UC_LOGIN
    usecase "Se déconnecer" as UC_LOGOUT
  }

  ' ─── Demandeur ──────────────────────────
  package "Espace Demandeur" {
    usecase "Déclarer un incident" as UC_CREATE
    usecase "Suivre ses tickets" as UC_TRACK
    usecase "Ajouter un commentaire" as UC_COMMENT
    usecase "Clôturer un ticket" as UC_CLOSE
    usecase "Consulter l'historique" as UC_HISTORY
  }

  ' ─── Technicien ─────────────────────────
  package "Espace Technicien" {
    usecase "Consulter tickets assignés" as UC_VIEW_TICKETS
    usecase "Prendre en charge un ticket" as UC_TAKE
    usecase "Mettre à jour le statut\n(En cours → Résolu)" as UC_STATUS
    usecase "Ajouter des notes internes" as UC_NOTES
    usecase "Rédiger rapport d'intervention" as UC_REPORT
  }

  ' ─── Administrateur ─────────────────────
  package "Espace Administrateur" {
    usecase "Gérer les utilisateurs (CRUD)" as UC_USERS
    usecase "Assigner un ticket\nà un technicien" as UC_ASSIGN
    usecase "Gérer les équipements (CRUD)" as UC_EQUIP
    usecase "Superviser tous les tickets" as UC_SUPERVISE
    usecase "Consulter les KPIs (Chart.js)" as UC_KPI
    usecase "Changer tout statut" as UC_ALL_STATUS
    usecase "Consulter le calendrier" as UC_CALENDAR
  }

  ' ─── Chatbot RAG (Support L1 - Création tickets) ──
  package "Chatbot RAG\n(Support L1 — Demandeur uniquement)" {
    usecase "Décrire le problème\n(guidage conversationnel)" as UC_DESCRIBE
    usecase "Rechercher solution\nsémantique (RAG)" as UC_SEARCH_RAG
    usecase "Classifier catégorie\net priorité (IA)" as UC_CLASSIFY
    usecase "Proposer auto-dépannage" as UC_AUTO_FIX
    usecase "Joindre fichiers\n(captures, logs)" as UC_ATTACH
    usecase "Créer ticket automatiquement\nsi échec auto-dépannage" as UC_AUTO_TICKET
    usecase "Éditer ticket\navant soumission" as UC_EDIT_TICKET
    usecase "Sauvegarder en local\n(mode hors-ligne)" as UC_OFFLINE
    usecase "Interroger Groq API" as UC_GROQ_CHAT
  }

  ' ─── Assistant IA (FAQ générale OCP) ─────
  package "Assistant IA\n(FAQ OCP — Accessible à tous)" {
    usecase "Poser une question\nsur OCP" as UC_QUESTION
    usecase "Interroger base de\nconnaissances FAQ" as UC_FAQ
    usecase "Interroger Groq API" as UC_GROQ
  }

}

' ══════════════════════════════════════════
' RELATIONS — Demandeur
' ══════════════════════════════════════════
D --> UC_LOGIN
D --> UC_LOGOUT
D --> UC_CREATE
D --> UC_TRACK
D --> UC_COMMENT
D --> UC_CLOSE
D --> UC_HISTORY
D --> UC_DESCRIBE
D --> UC_QUESTION

' ══════════════════════════════════════════
' RELATIONS — Technicien
' ══════════════════════════════════════════
T --> UC_LOGIN
T --> UC_LOGOUT
T --> UC_VIEW_TICKETS
T --> UC_TAKE
T --> UC_STATUS
T --> UC_NOTES
T --> UC_REPORT
T --> UC_QUESTION

' ══════════════════════════════════════════
' RELATIONS — Administrateur
' ══════════════════════════════════════════
A --> UC_LOGIN
A --> UC_LOGOUT
A --> UC_USERS
A --> UC_ASSIGN
A --> UC_EQUIP
A --> UC_SUPERVISE
A --> UC_KPI
A --> UC_ALL_STATUS
A --> UC_CALENDAR
A --> UC_QUESTION

' ══════════════════════════════════════════
' RELATIONS — Chatbot RAG (workflow interne)
' ══════════════════════════════════════════
UC_DESCRIBE ..> UC_SEARCH_RAG : <<include>>
UC_DESCRIBE ..> UC_CLASSIFY : <<include>>
UC_SEARCH_RAG ..> UC_AUTO_FIX : <<include>>
UC_DESCRIBE ..> UC_ATTACH : <<extend>>
UC_AUTO_FIX ..> UC_AUTO_TICKET : <<extend>>
UC_AUTO_TICKET ..> UC_EDIT_TICKET : <<extend>>
UC_AUTO_TICKET ..> UC_CREATE : <<include>>
UC_DESCRIBE ..> UC_OFFLINE : <<extend>>
UC_SEARCH_RAG ..> UC_GROQ_CHAT : <<include>>
IA --> UC_GROQ_CHAT

' ══════════════════════════════════════════
' RELATIONS — Assistant IA (workflow interne)
' ══════════════════════════════════════════
UC_QUESTION ..> UC_FAQ : <<include>>
UC_FAQ ..> UC_GROQ : <<include>>
IA --> UC_GROQ

' ══════════════════════════════════════════
' RELATIONS — include/extend généraux
' ══════════════════════════════════════════
UC_CREATE ..> UC_LOGIN : <<include>>
UC_STATUS ..> UC_REPORT : <<extend>>
UC_ASSIGN ..> UC_SUPERVISE : <<include>>

@enduml
```

#### 3.2 Diagramme de Transition d'États des Tickets

```mermaid
stateDiagram-v2
    [*] --> Demandeur : Crée un incident
    Demandeur --> Assistant_IA : Demande de conseil L1
    Assistant_IA --> Demandeur : Résolution réussie
    Assistant_IA --> Administrateur : Échec auto-résolution (Création du ticket)
    Administrateur --> Technicien : Affectation du ticket (L2)
    Technicien --> Technicien : Analyse & Résolution (En cours -> Résolu)
    Technicien --> Demandeur : Validation & Clôture du ticket
```

#### 3.3 Diagramme de Séquence : Gestion des Tickets par le Technicien (PlantUML)

```plantuml
@startuml DiagrammeSequenceTechnicien_V3

skinparam BoxPadding 10
skinparam ParticipantPadding 10
skinparam ResponseMessageBackgroundColor #FFF
skinparam MaxMessageSize 250
skinparam defaultFontName Arial
skinparam defaultFontSize 12

' Couleur thématique : Bleu / Vert
skinparam Actor {
  BackgroundColor #E3F2FD
  BorderColor #1565C0
  FontStyle bold
}

skinparam Participant {
  BackgroundColor #E8F5E9
  BorderColor #2E7D32
  FontStyle bold
}

skinparam Database {
  BackgroundColor #FFFDE7
  BorderColor #F57F17
}

actor "Technicien" as Tech
box "Frontend - Angular" #F0F4C3
  participant "Vue Interventions\n(InterventionsComponent)" as UI
  participant "IncidentService" as Service
end box

box "Backend - PHP" #E1F5FE
  participant "API (incidents.php)" as API
end box

database "Base de Données" as DB

' ══════════════════════════════════════════
' 1. CHARGEMENT ET CONSULTATION DES TICKETS
' ══════════════════════════════════════════
== 1. Chargement et Consultation des Tickets ==
Tech -> UI : Accède à l'Espace Interventions
activate UI
UI -> Service : getIncidents()
activate Service
Service -> API : GET /incidents.php
activate API
API -> DB : SELECT * FROM incidents WHERE technicien_id = ID
activate DB
DB --> API : Résultats incidents
deactivate DB
API --> Service : JSON (liste des tickets)
deactivate API
Service --> UI : Observable<Incident[]>
deactivate Service
UI --> Tech : Affiche la liste des tickets assignés
deactivate UI

' ══════════════════════════════════════════
' 2. PRISE EN CHARGE D'UN TICKET
' ══════════════════════════════════════════
== 2. Prise en charge d'un Ticket (En cours) ==
Tech -> UI : Clique sur "Prendre en charge"
activate UI
UI -> Service : updateIncident(id, { statut: 'EN_COURS' })
activate Service
Service -> API : PUT /incidents.php?id={id} (body: statut='EN_COURS')
activate API
API -> DB : UPDATE incidents SET statut='EN_COURS' WHERE id={id}
activate DB
DB --> API : Confirmation update
deactivate DB
API --> Service : JSON (success: true)
deactivate API
Service --> UI : Response OK
deactivate Service
UI -> UI : Afficher Toast Success
UI --> Tech : Affiche le statut du ticket comme "En cours"
deactivate UI

' ══════════════════════════════════════════
' 3. RÉSOLUTION DU TICKET
' ══════════════════════════════════════════
== 3. Diagnostic et Résolution du Ticket ==
Tech -> UI : Saisit le diagnostic & la solution
activate UI
Tech -> UI : Clique sur "Valider Résolution"
UI -> Service : updateIncident(id, { statut: 'TERMINEE', diagnostic, solution })
activate Service
Service -> API : PUT /incidents.php?id={id}\n(body: statut='TERMINEE', diagnostic, solution)
activate API
API -> DB : UPDATE incidents SET statut='TERMINEE', diagnostic='...', solution='...' WHERE id={id}
activate DB
DB --> API : Confirmation update
deactivate DB
API --> Service : JSON (success: true)
deactivate API
Service --> UI : Response OK
deactivate Service
UI -> UI : Afficher Toast Success ("Intervention terminée !")
UI -> UI : Rafraîchir la liste des tickets
UI --> Tech : Affiche le ticket comme "Terminé"
deactivate UI

@enduml
```

#### 3.1 Le Demandeur
C'est l'utilisateur final qui exprime un besoin ou signale un dysfonctionnement.
* **Création et déclaration :** Renseigne les caractéristiques de l'anomalie (titre, description, niveau d'urgence, équipement concerné).
* **Assistant Intelligent :** Interagit avec le chatbot d'assistance pour tenter de résoudre le problème par lui-même avant de soumettre un ticket.
* **Suivi en temps réel :** Visualise l'état de ses requêtes (En attente, En cours, Clôturé) via son tableau de bord dédié.
* **Historique des demandes :** Accède à l'ensemble de ses anciens tickets pour consulter les solutions apportées.

#### 3.2 Le Technicien
C'est le profil opérationnel en charge de la maintenance physique et logicielle.
* **Prise en charge :** S'attribue ou reçoit des incidents à résoudre.
* **Traitement technique :** Met à jour le cycle de vie du ticket (marqué "En cours", ajout de notes et compte-rendus de résolution).
* **Gestion du matériel :** Signale les pannes matérielles associées aux fiches équipements.

#### 3.3 L'Administrateur
Il possède un contrôle total sur l'application et la gouvernance de la plateforme.
* **Gestion des habilitations (CRUD) :** Crée, modifie et désactive les comptes utilisateurs (Demandeurs, Techniciens, Administrateurs).
* **Planification :** Gère le calendrier global pour planifier et suivre les interventions sur site.
* **Supervision du parc (Équipements) :** Administre l'inventaire matériel connecté au système.
* **Affectation et régulation :** Réaffecte si nécessaire les tickets critiques aux techniciens les plus disponibles.
* **Analyses & Décision :** Accède à des tableaux de bord statistiques pour surveiller la performance globale du support informatique (temps moyen de résolution, volumétrie des incidents).

---

### Section 4 : Sécurité et Fiabilité du Système

La protection des données d'entreprise et le contrôle d'accès constituent des priorités fondamentales au sein de la plateforme **Antigravity**.

#### 4.1 Authentification et Autorisation
* **Gestion sécurisée via JWT (JSON Web Tokens) :** Gérée par la couche d'authentification intégrée de Supabase. Les jetons d'accès cryptés sont transmis à chaque requête HTTP pour certifier l'identité de l'utilisateur.
* **Hachage des Mots de Passe :** Utilisation d'algorithmes de chiffrement asymétrique (Bcrypt ou équivalent géré par le fournisseur d'identité) empêchant le stockage en clair des données d'accès.
* **Sécurité au niveau des lignes (Row Level Security - RLS) :** Au niveau de la base de données PostgreSQL, des politiques RLS sont configurées pour garantir qu'un Demandeur ne puisse lire ou modifier que ses propres tickets, tandis que les Techniciens et Administrateurs disposent de règles d'accès élargies.

#### 4.2 Sécurité des Données et Fiabilité des Flux
* **Prévention des Injections SQL :** L'utilisation de l'API cliente Supabase et d'un ORM élimine les risques d'injections en utilisant systématiquement des requêtes paramétrées.
* **Validation stricte des formulaires :** Les entrées utilisateurs au niveau du frontend (Angular Reactive Forms) et du backend font l'objet d'une validation rigoureuse (types, longueurs, caractères autorisés) pour empêcher l'exécution de scripts malveillants (failles XSS).
* **Sécurisation de la clé d'API de l'IA :** La clé d'accès à l'API de traitement du langage naturel (Groq) n'est jamais exposée côté client. Elle est conservée et encapsulée en toute sécurité au sein du serveur proxy FastAPI (backend), garantissant son étanchéité face aux utilisateurs finaux.

---

### Conclusion Générale

La plateforme **Antigravity** représente une solution moderne, performante et évolutive pour répondre aux problématiques de gestion d'incidents au sein des organisations. En combinant la réactivité d'un frontend en **Angular 21** et la puissance d'un moteur d'intelligence artificielle hébergé sous **FastAPI**, l'outil permet d'optimiser significativement les flux de traitement.

L'introduction de profils d'accès différenciés couplée à des politiques de sécurité strictes (RLS, JWT) garantit l'intégrité des informations confidentielles de l'entreprise. Ainsi, **Antigravity** ne se limite pas à être un simple outil d'enregistrement de tickets, mais s'inscrit comme un véritable copilote d'aide à la décision et de maximisation de l'efficacité informatique opérationnelle.
