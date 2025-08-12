# ChronoFlow — Modèle de données (Firestore + Realtime Database)

Ce document décrit la structure des données utilisée par l'application, avec exemples de documents et bonnes pratiques de sécurité/performance.

## 1) Firestore (base principale, offline avec cache IndexedDB)

- Racine par utilisateur authentifié: `users/{uid}`
- Jours regroupés par mois: `users/{uid}/days/{yyyy-mm}` (1 document par mois)
- Budgets mensuels: `users/{uid}/budgets/{yyyy-mm}`
- Détails volumineux (optionnel): `users/{uid}/months/{yyyy-mm}/activities|transactions`
- Partage/UUID: sous-collections dédiées dans `users/{uid}` et stats publiques `users/{uid}/publicStats/{yyyy-mm}`

### 1.1. Document mensuel des jours — `users/{uid}/days/{yyyy-mm}`

Champs proposés (pas de chiffrement côté client dans le MVP). Le document contient une map `days` indexée par date ISO (YYYY-MM-DD), avec des agrégats rapides et des listes récentes limitées:

```json
{
  "days": {
    "2025-08-11": {
      "totals": {
        "time": { "work": 480, "sport": 60 },
        "money": { "entrant": 0, "sortant": 35 }
      },
      "recentItems": {
        "activities": [
          { "id": "a1", "name": "Sport", "category": "fitness", "duration": 60, "timestamp": {"_seconds": 1723392000, "_nanoseconds": 0} }
        ],
        "transactions": [
          { "id": "t1", "amount": 35, "type": "sortant", "category": "resto", "timestamp": {"_seconds": 1723395600, "_nanoseconds": 0} }
        ]
      }
    }
  },
  "updatedAt": {"_seconds": 1723399200, "_nanoseconds": 0}
}
```

- Accès: propriétaire en lecture/écriture. Membres (partage) lisent uniquement des stats publiques (voir 1.4).
- Indexes conseillés: non requis sur ce doc; prévoir des index si usage de subcollections par timestamp/catégorie.

### 1.2. Détails volumineux — `users/{uid}/months/{yyyy-mm}/activities|transactions` (optionnel)

Utiliser ces subcollections si les listes par jour deviennent volumineuses. Exemple transaction détaillée:

```json
{
  "amount": 35,
  "type": "sortant",
  "category": "resto",
  "notes": "déj",
  "timestamp": {"_seconds": 1723395600, "_nanoseconds": 0},
  "day": "2025-08-11"
}
```

### 1.3. Budgets mensuels — `users/{uid}/budgets/{yyyy-mm}`

```json
{
  "envelopes": [
    { "category": "loisirs", "limit": 200, "spent": 35 },
    { "category": "courses", "limit": 300, "spent": 0 }
  ],
  "updatedAt": {"_seconds": 1723310000, "_nanoseconds": 0}
}
```

### 1.4. Partage — demandes, membres, stats publiques

#### Demandes — `users/{uid}/shareRequests/{requestId}`

```json
{
  "requesterId": "abcUser123",
  "status": "pending",  // "pending" | "accepted" | "rejected"
  "createdAt": {"_seconds": 1691760000, "_nanoseconds": 0}
}
```

#### Membres autorisés — `users/{uid}/sharedWith/{memberUid}`

```json
{
  "action": "lire",      // lecture seule sur stats globales
  "addedAt": {"_seconds": 1691761000, "_nanoseconds": 0}
}
```

#### Espace privé — `users/{uid}/private/uuid`

```json
{
  "value": "c4d1bfa4-...",
  "createdAt": {"_seconds": 1691759000, "_nanoseconds": 0}
}
```

#### Stats publiques (lecture membres) — `users/{uid}/publicStats/{yyyy-mm}`

```json
{
  "money": { "entrant": 1000, "sortant": 650 },
  "time": { "work": 7200, "loisirs": 1200 },
  "topCategories": {
    "money": ["loisirs", "courses"],
    "time": ["work", "sport"]
  },
  "updatedAt": {"_seconds": 1723399200, "_nanoseconds": 0}
}
```

### 1.5. Règles Firestore (extrait logique)

- Propriétaire: lecture/écriture sur `users/{uid}`.
- Membres listés dans `sharedWith`: lecture sur champs non sensibles (stats globales).
- Pas de chiffrement côté client dans le MVP: les règles Firestore doivent restreindre l'accès strictement au propriétaire. Pour le partage (`sharedWith`), retourner seulement des agrégats non sensibles côté client.


### 1.6. Comptage des documents par utilisateur (modèle mensuel)

Pour un utilisateur donné (`users/{uid}`), le nombre total de documents Firestore est:

- 1 document racine de l'utilisateur: `users/{uid}` (facultatif mais recommandé)
- ~12 documents des jours/an: `users/{uid}/days/{yyyy-mm}`
- ~12 documents budgets/an: `users/{uid}/budgets/{yyyy-mm}`
- + `N` documents pour `shareRequests`: `users/{uid}/shareRequests/{requestId}`
- + `M` documents pour `sharedWith`: `users/{uid}/sharedWith/{memberUid}`
- + 1 document pour l'UUID privé: `users/{uid}/private/uuid`

Optionnel (si volumétrie): subcollections de détails par mois (activities/transactions) non comptées ici.

Exemple: si un utilisateur a 2 demandes de partage en base (`N=2`) et 3 membres autorisés (`M=3`), le total sera `3 + 2 + 3 = 8` documents.

Note limite Firestore: un document a une taille maximale d’environ 1 MiB. Le document `users/{uid}/days` contenant toutes les journées doit donc rester sous cette limite. Stratégies si besoin:
- Archiver par année/mois (`users/{uid}/days_2025`, `days_2026`, etc.)
- Ou basculer sur un document par mois (`users/{uid}/months/2025-08`) si le volume par jour devient important.


## 2) Realtime Database (optionnel, états éphémères/temps réel)

Utilisée pour des états très dynamiques, non critiques et non sensibles (ex.: classements en direct, notifications UI rapides). Aucune gestion de statut en ligne/hors-ligne n'est prévue.

Racine proposée:

```
rtdb/
  live/
    leaderboard/
      {groupId}/
        scoreTotals: { "uid1": 120, "uid2": 95 }
    notifications/
      {uid}/
        last: { type: "budget_alert", at: 1691763000000 }
```

### 2.1. `live/leaderboard/{groupId}`
- Agrégations rapides pour classements compétitifs.
- Les valeurs persistantes de référence restent dans Firestore; RTDB sert de cache/snapshot live.

### 2.2. `live/notifications/{uid}`
- Dernière notification/état éphémère pour l’UX.
- Les vraies notifications push passent via FCM; RTDB est un plus pour l’UI en temps réel.


## 3) Bonnes pratiques

- Pas de chiffrement côté client pour le MVP. La sécurité repose sur les règles Firestore.
- Minimiser la taille des documents: agrégats + recentItems dans `days/{month}`; détails en subcollections au besoin.
- RTDB pour états éphémères seulement (classements, notifications UI); pas de données sensibles.
- Utiliser `onSnapshot` + cache offline de Firestore (IndexedDB) pour l’UX hors-ligne.


## 4) Résumé des chemins

- Firestore
  - `users/{uid}`
    - `days/{yyyy-mm}`: { days: { YYYY-MM-DD: { totals{}, recentItems{} } }, updatedAt }
    - `months/{yyyy-mm}/activities/{activityId}` (optionnel)
    - `months/{yyyy-mm}/transactions/{txId}` (optionnel)
    - `budgets/{yyyy-mm}`: { envelopes[], updatedAt }
    - `publicStats/{yyyy-mm}`: agrégats non sensibles (lecture partagée)
    - `shareRequests/{requestId}`: { requesterId, status, createdAt }
    - `sharedWith/{memberUid}`: { action, addedAt }
    - `private/uuid`: { value, createdAt }

- Realtime Database (optionnel)
  - `live/leaderboard/{groupId}`: { scoreTotals }
  - `live/notifications/{uid}`: { last }
