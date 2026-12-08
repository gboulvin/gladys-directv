# DirecTV

DirecTV-Receiver: aktueller Sender, Umschalten, Fernbedienung, Standby

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **DirecTV** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: Die Integration erscheint in der Liste.

## Konfiguration

Erlauben Sie am Receiver den externen Zugriff: **Einstellungen → Whole-Home → Externes Gerät → Externen Zugriff erlauben**. Geben Sie dann im Reiter **Konfiguration** die **IP-Adresse** des Receivers ein (vergeben Sie ihm im Router eine feste Adresse). Port (8080) und Client-Adresse (`0` = Haupt-Receiver; für eine Genie-Mini-Box deren Adresse) müssen selten geändert werden. Klicken Sie auf **Verbindung testen** und speichern Sie.

## Verwendung

Der Receiver erscheint im Reiter für die Erkennung als ein Gerät mit drei Funktionen: **Power** (an oder Standby, steuerbar), **Sender** (der aktuelle Sender, ändern Sie ihn zum Umschalten) und **Sendung** (der Titel auf dem Bildschirm). Der Receiver wird im gewählten Intervall gelesen (höchstens einmal pro Minute). Die Integration spricht nur mit dem Receiver in Ihrem lokalen Netzwerk: kein Konto, keine Cloud.

## Szenen und Dashboards

**Auslöser**: _Sender gewechselt_ (Filter nach Sender; Variablen: Nummer, Sendername, Sendungstitel) und _Receiver an oder Standby_. **Aktionen**: _Sender wechseln_ und _Fernbedienungstaste drücken_ (Power, Wiedergabe, Pause, Guide, Pfeile ...). **Widget**: _DirecTV-Receiver_ zeigt Sender und Sendung mit Tasten für Sender +/-, Pause und Standby.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-directv/issues).
