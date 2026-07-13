# Comparaison & Architecture : Actuelle vs Cible

Ce document compare l'architecture actuellement implémentée dans le code source de l'application **Antigravity** avec l'architecture cible illustrée dans vos schémas (impliquant **Laravel** et un **pipeline RAG complet avec Vector Store**).

---

## 1. Analyse Comparative de l'Architecture

| Composant | Architecture Actuelle (Code Source) | Architecture Cible (Vos Schémas) | Écart / Action requise |
| :--- | :--- | :--- | :--- |
| **Frontend** | **Angular 21** (TypeScript, RxJS, Lucide) | **Angular** (TypeScript, RxJS, Material) | **Alignement OK** |
| **Backend API** | **PHP Natif** (Scripts procéduraux sous XAMPP : `incidents.php`, `login.php`, etc. utilisant PDO) | **Laravel Backend API** (Eloquent ORM, Middlewares, structure MVC) | **Écart majeur** : Le code actuel n'utilise pas Laravel, mais des scripts PHP natifs. |
| **Base de données** | **MySQL** (`ocp_incident` et `assistant_ocp`) | **MySQL** | **Alignement OK** |
| **Service IA** | **FastAPI** (`main.py` agissant comme proxy Groq sans persistance locale) | **FastAPI Service IA** (Endpoints `/chat` + Pipeline RAG + Vector Store) | **Écart technique** : FastAPI sert de proxy direct. La recherche RAG est actuellement déléguée à PHP. |
| **Pipeline RAG** | **Hybride / SQL LIKE** dans [search_faq.php](file:///c:/xampp2/htdocs/ocp-backend/search_faq.php) (recherche textuelle sur la table `faq_ocp`) | **Vector Search / Cosine Similarity** (Embeddings de la base de connaissances et similarité cosinus) | **Écart technique** : Remplacer la recherche SQL `LIKE` par un système d'embeddings (ex: SentenceTransformers dans FastAPI). |

---

## 2. Schéma de l'Architecture Actuelle (Basé sur le Code Source)

Voici le flux réel implémenté aujourd'hui :

```mermaid
flowchart TB
    Utilisateur((Utilisateur)) -->|HTTPS| Angular[Angular Frontend]
    
    subgraph Backend_PHP [Serveur Apache / XAMPP]
        Angular -->|REST JSON / HTTP| PHP[PHP Natif API]
        PHP -->|PDO / MySQLi| DB_Incidents[(MySQL: ocp_incident)]
        PHP -->|Recherche LIKE| DB_FAQ[(MySQL: assistant_ocp)]
    end

    subgraph Service_IA [Python]
        Angular -->|HTTP POST /chat| FastAPI[FastAPI Proxy]
        FastAPI -->|API Call| Groq[Groq API: Llama 3.3]
    end
```

---

## 3. Schéma de l'Architecture Cible (Basé sur vos Images)

Si vous souhaitez migrer le projet pour correspondre exactement à vos schémas :

```mermaid
flowchart TB
    Utilisateur((Utilisateur)) -->|HTTPS| Angular[Angular Frontend]
    
    subgraph Backend_Laravel [Serveur Laravel]
        Angular -->|REST JSON / HTTP| Laravel[Laravel API]
        Laravel -->|Eloquent ORM| DB_MySQL[(MySQL Database)]
    end

    subgraph Service_IA_RAG [FastAPI Service IA]
        Angular -->|HTTP POST /chat| FastAPI_Target[FastAPI Endpoints]
        FastAPI_Target -->|Calcul de vecteurs| Embeddings[Embeddings & Cosine Similarity]
        Embeddings -->|Recherche vectorielle| KB[(Knowledge Base Vector Store)]
        FastAPI_Target -->|API Call| Groq_Target[Groq API: Llama 3.3]
    end

    Laravel -->|HTTP/gRPC| FastAPI_Target
```

---

## 4. Feuille de route pour atteindre la cible
Si vous souhaitez aligner le code avec vos schémas :
1. **Migration Backend :** Réécrire les scripts PHP natifs (comme [incidents.php](file:///c:/xampp2/htdocs/ocp-backend/incidents.php)) sous forme de contrôleurs et modèles **Laravel** (avec Eloquent).
2. **Pipeline RAG & Vector Store :**
   * Ajouter une bibliothèque d'embeddings dans le serveur FastAPI (comme `sentence-transformers` ou l'API d'embeddings OpenAI/Cohere).
   * Mettre en place un Vector Store léger (comme ChromaDB, pgvector ou FAISS) pour stocker et chercher les vecteurs de la FAQ à la place de la recherche textuelle MySQL `LIKE`.
