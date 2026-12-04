# Agent des pannes — PC de l'atelier

Ce petit programme tourne sur le PC de l'atelier. Toutes les 2 secondes, il demande à la plateforme quelles pannes doivent être actives, commande les cartes relais Waveshare et renvoie leur état. Le prof voit dans l'onglet **Pannes** si le PC est en ligne et si chaque carte répond.

## Installation (une seule fois)

1. **Node.js** : installe la version LTS depuis https://nodejs.org (Windows, Mac ou Linux).
2. **Les fichiers** : copie ce dossier `agent-atelier` sur le PC (par exemple `C:\agent-atelier` ou `/opt/agent-atelier`).
3. **La clé** : dans l'éditeur Apps Script du projet « Données » de la plateforme, choisis la fonction `cleAgent` et clique sur **Exécuter**. La clé s'affiche dans le journal d'exécution.
4. **La configuration** : copie `agent-config.exemple.json` en `agent-config.json`, puis colle la clé dans `"cle"`. L'adresse `"url"` est celle du déploiement « Données » (la même que `API_URL` dans `js/config.js`).
5. **Le réseau** : le PC doit atteindre Internet (pour la plateforme) et les cartes relais. Le mieux est une 2e carte réseau reliée au switch des cartes, avec une IP fixe dans leur plage (par exemple 192.168.50.1 / 255.255.255.0) ; les élèves ne voient alors pas les cartes.

## Lancer

```
cd agent-atelier
node agent-pannes.js
```

**Ctrl+C** arrête l'agent : tous les relais retombent au repos, les machines fonctionnent normalement.

Pour qu'il démarre tout seul avec le PC :
- **Windows** : Planificateur de tâches › Créer une tâche › Déclencheur « Au démarrage » › Action : `node C:\agent-atelier\agent-pannes.js`.
- **Linux** : un service systemd (`ExecStart=/usr/bin/node /opt/agent-atelier/agent-pannes.js`, `Restart=always`).

## Les cartes

- Chaque machine a sa carte, avec une **IP différente** : change-la dans la page web de la carte (réglage d'usine 192.168.1.200). Mets aussi un mot de passe (« Modify Web Login Key »).
- Dans la plateforme, onglet **Pannes › Machines et pannes** : IP, port (4196 en usine), protocole (« RTU dans TCP » en usine) et nombre de relais (8, 16, 30 ou 32).
- Câblage : panne « coupure » = contact **NF** en série ; panne « court-circuit » = contact **NO** en parallèle. Relais au repos = machine normale, même si le PC est éteint.
- Jamais de relais de panne dans un circuit de sécurité (arrêt d'urgence, protecteurs).

## Si la plateforme ne répond plus

Les pannes en cours restent telles quelles ; l'agent réessaie toutes les 2 secondes et l'écrit dans sa fenêtre. Pour tout remettre au repos sans la plateforme : Ctrl+C.
