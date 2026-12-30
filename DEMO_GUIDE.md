# TapResto — guide de présentation

## Avant de commencer

Dans le dossier du projet, lancer `npm ci` si les dépendances ne sont pas installées, puis `npm start`. Ouvrir l’adresse localhost indiquée dans le terminal. Utiliser le même navigateur, le même port et un seul onglet pendant la démonstration.

Les comptes sont fictifs. Respecter la majuscule au début du mot de passe.

| Rôle | Adresse e-mail | Mot de passe |
| --- | --- | --- |
| Client | client@tapresto.com | Client123 |
| Employé | employee@tapresto.com | Employee123 |
| Manager | manager@tapresto.com | Manager123 |

## Démonstration en cinq minutes

1. **Client** — Ouvrir Menu. Ajouter Grilled Salmon et Caesar Salad. Cliquer sur My Cart et passer le saumon à deux portions. Avec les prix de départ, le total est de 365 MAD, soit 2 × 145 + 75. Valider avec un téléphone et une adresse fictifs. Noter le numéro de commande. Dans My Payments, le paiement est en attente.
2. **Réservation** — Dans My Reservations, choisir demain à 19 h, deux personnes et une table libre. Valider et noter la table. Revenir au formulaire et essayer 20 h le même jour. La table est encore réservée car chaque réservation dure 90 minutes. Actualiser la page pour montrer que la session reste ouverte. Cliquer sur Sign out.
3. **Employé** — Ouvrir Orders et rechercher le numéro noté. Passer la commande à Preparing puis à Completed. Dans Reservations, chercher le client et choisir Confirmed pour la nouvelle réservation. Ajouter puis cocher une tâche dans My Tasks. Se déconnecter.
4. **Manager** — Montrer le tableau de bord. Le revenu augmente du montant de la commande terminée. Cliquer sur Voir tout pour retrouver la réservation. Revenir au tableau de bord et cliquer sur Menu pour gérer les plats. Dans Payments, rechercher la commande et passer le paiement à Paid. Montrer les quantités séparées par unité dans Inventory. Se déconnecter.
5. **Retour au compte client** — Vérifier les quantités dans My Orders, le statut Confirmed dans My Reservations et le statut Paid dans My Payments.

## Questions possibles du professeur

**Pourquoi utiliser Redux Toolkit ?** Les pages lisent les mêmes données. Une action modifie le store et les composants concernés affichent le résultat.

**Quelle est la différence entre une commande terminée et un paiement reçu ?** Completed indique la fin du service. Paid indique que le règlement a été enregistré. Les deux statuts sont indépendants.

**Comment éviter une double réservation ?** On vérifie la date, la capacité et le statut de la table. Pour une même table, deux débuts doivent être espacés d’au moins 90 minutes. Une annulation libère le créneau.

**Pourquoi garder le prix dans la commande ?** Si le manager change le prix du plat demain, l’ancienne commande garde le prix du jour de l’achat.

**Comment limiter les accès ?** ProtectedRoute vérifie la session. RoleRoute vérifie le rôle pour les pages réservées. Les historiques utilisent l’identifiant du client. Ces contrôles servent à la démonstration.

**Que faudrait-il pour un vrai restaurant ?** Un serveur, une base de données, des contrôles d’accès côté serveur et des services pour les paiements et les e-mails.

## Limites à annoncer

- Les données sont locales au navigateur. Deux appareils ne se synchronisent pas. Utiliser uniquement des données fictives.
- L’authentification est simulée. Les mots de passe sont hachés, mais le stockage local reste modifiable.
- Le paiement, le contact et la récupération de mot de passe sont simulés. Aucun débit ni envoi d’e-mail.
- Les fiches clients et employés du manager sont séparées des comptes de connexion. L’adresse de connexion est en lecture seule.
- Pour une démo avec les données initiales, ouvrir une nouvelle session privée sans autre fenêtre privée active. Les changements de cette session disparaissent à sa fermeture.
