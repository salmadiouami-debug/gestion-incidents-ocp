import mysql.connector
from deep_translator import GoogleTranslator
import time
import sys

def main():
    # 1. Configuration de la connexion MySQL
    db_config = {
        'host': 'localhost',
        'database': 'ocp_incidents',
        'user': 'root',
        'password': ''
    }

    print("Connexion à la base de données...")
    try:
        conn = mysql.connector.connect(**db_config)
        cursor = conn.cursor()
    except Exception as e:
        print(f"Erreur de connexion : {e}")
        sys.exit(1)

    # 2. Ajout des colonnes _fr si elles n'existent pas déjà
    print("Vérification des colonnes _fr dans la table kaggle_incidents...")
    columns_to_add = {
        'subject_fr': 'TEXT DEFAULT NULL',
        'body_fr': 'TEXT DEFAULT NULL',
        'answer_fr': 'TEXT DEFAULT NULL'
    }

    for col_name, col_type in columns_to_add.items():
        try:
            cursor.execute(f"ALTER TABLE kaggle_incidents ADD COLUMN {col_name} {col_type}")
            print(f"Colonne {col_name} ajoutée avec succès.")
            conn.commit()
        except mysql.connector.Error as err:
            # Code d'erreur 1060 = colonne déjà existante
            if err.errno == 1060:
                print(f"La colonne {col_name} existe déjà.")
            else:
                print(f"Erreur lors de l'ajout de {col_name} : {err}")

    # 3. Récupération des lignes non encore traduites
    print("Recherche des lignes non encore traduites...")
    cursor.execute("""
        SELECT id, subject, body, answer 
        FROM kaggle_incidents 
        WHERE (subject_fr IS NULL AND subject IS NOT NULL AND subject != '') 
           OR (body_fr IS NULL AND body IS NOT NULL AND body != '') 
           OR (answer_fr IS NULL AND answer IS NOT NULL AND answer != '')
    """)
    rows = cursor.fetchall()
    total_to_translate = len(rows)
    print(f"Nombre total de lignes à traduire : {total_to_translate}")

    if total_to_translate == 0:
        print("Tout est déjà traduit ! Fin du script.")
        cursor.close()
        conn.close()
        return

    # Limite optionnelle de traduction par exécution pour éviter les blocages d'IP
    batch_limit = 500  
    print(f"Lancement de la traduction (limite de ce lot : {batch_limit} lignes)...")

    translator = GoogleTranslator(source='en', target='fr')

    def safe_translate(text):
        if not text or not text.strip():
            return ""
        # Limite de taille de la traduction Google gratuite
        if len(text) > 4500:
            text = text[:4500]
        try:
            return translator.translate(text)
        except Exception as e:
            print(f"\n[Alerte] Erreur lors de la traduction (attente de 3s...) : {e}")
            time.sleep(3)
            try:
                return translator.translate(text)
            except:
                return None

    count = 0
    for id_val, subject, body, answer in rows:
        if count >= batch_limit:
            print(f"\nLimite de lot de {batch_limit} atteinte. Arrêt temporaire pour éviter d'être banni par le traducteur.")
            break

        print(f"\rTraduction ligne {count + 1}/{batch_limit} (ID globale : {id_val})...", end="", flush=True)

        subject_fr = safe_translate(subject)
        body_fr = safe_translate(body)
        answer_fr = safe_translate(answer)

        # Si l'une des traductions échoue complètement (ex : blocage temporaire d'IP), on saute
        if (subject and not subject_fr) or (body and not body_fr) or (answer and not answer_fr):
            print("\n[Alerte] Traduction échouée (possible blocage temporaire). Pause de 5 secondes avant de continuer...")
            time.sleep(5)
            continue

        try:
            cursor.execute("""
                UPDATE kaggle_incidents 
                SET subject_fr = %s, body_fr = %s, answer_fr = %s 
                WHERE id = %s
            """, (subject_fr, body_fr, answer_fr, id_val))
            
            # Commit toutes les 10 lignes pour garder la base à jour régulièrement
            if count % 10 == 0:
                conn.commit()
        except mysql.connector.Error as err:
            print(f"\nErreur lors de la mise à jour de l'ID {id_val} : {err}")
            
        count += 1
        # Petite pause pour ne pas saturer l'API gratuite
        time.sleep(0.25)

    conn.commit()
    print(f"\nLot terminé. {count} lignes ont été traduites avec succès lors de cette session.")
    cursor.close()
    conn.close()

if __name__ == '__main__':
    main()
