# DirecTV

Récepteurs DirecTV : chaîne en cours, zapping, télécommande et veille

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **DirecTV** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

Sur le récepteur, autorisez l'accès externe : **Paramètres → Whole-Home → Appareil externe → Autoriser l'accès externe**. Puis, dans l'onglet **Configuration** de l'intégration, saisissez l'**adresse IP** du récepteur (donnez-lui une adresse fixe sur votre box). Le port (8080) et l'adresse du client (`0` = récepteur principal ; utilisez l'adresse d'un client Genie pour piloter un mini boîtier) changent rarement. Cliquez sur **Tester la connexion**, puis enregistrez.

## Utilisation

Le récepteur apparaît dans l'onglet de découverte comme un appareil à trois fonctions : **Alimentation** (allumé ou en veille, commandable), **Chaîne** (la chaîne regardée, à modifier pour zapper) et **Programme** (le titre à l'écran). Le récepteur est lu à l'intervalle choisi (une minute au mieux). L'intégration ne parle qu'au récepteur de votre réseau local : ni compte, ni cloud.

## Scènes et tableaux de bord

**Déclencheurs** : _Chaîne changée_ (filtre par chaîne ; variables : numéro, nom de la chaîne, titre du programme) et _Récepteur allumé ou en veille_. **Actions** : _Changer de chaîne_ et _Appuyer sur une touche_ (veille, lecture, pause, guide, flèches...). **Widget** : _Récepteur DirecTV_ montre la chaîne et le programme, avec boutons chaîne +/-, pause et veille.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-directv/issues).
