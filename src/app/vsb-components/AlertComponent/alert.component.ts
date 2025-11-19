import { Alert, AlertType } from './alert';
import { AlertService } from './../../vsb-providers/alert.service';

import { Component, OnInit } from '@angular/core';


@Component({
    moduleId: module.id,
    selector: 'alert',
    templateUrl: 'alert.component.html'
})

export class AlertComponent {
    alerts: Alert[] = [];

    constructor(private alertService: AlertService) { }

    ngOnInit() {
        this.alertService.getAlert().subscribe((alert: Alert) => {
            if (!alert) {
                // clear alerts when an empty alert is receiveddd
                this.alerts = [];
                return;
            }

            // add alert to array
            //this.alerts = [];

            this.alerts[0] = alert;
        });
    }

    removeAlert(alert: Alert) {
        this.alerts = this.alerts.filter(x => x !== alert);
    }

    cssClass(alert: Alert) {
        if (!alert) {
            return;
        }

        // return css class based on alert type
        switch (alert.type) {
            case AlertType.Success:
                return 'alert alert-success';
            case AlertType.Error:
                return 'alert alert-danger';
            case AlertType.Info:
                return 'alert alert-info';
            case AlertType.Warning:
                return 'alert alert-warning';
        }
    }



    cssIconClass(alert: Alert) {
        if (!alert) {
            return;
        }

        // return css class based on alert type
        switch (alert.type) {
            case AlertType.Success:
                return 'la la-check';
            case AlertType.Error:
                return 'la la-warning';
            case AlertType.Info:
                return 'la la-info';
            case AlertType.Warning:
                return 'la la-warning';
        }
    }


    alertTitle(alert: Alert) {
        if (!alert) {
            return;
        }

        if (alert.title == null) {
            switch (alert.type) {
                case AlertType.Success:
                    return 'Erfolgreich!';
                case AlertType.Error:
                    return 'Fehler!';
                case AlertType.Info:
                    return 'Info!';
                case AlertType.Warning:
                    return 'Warnung!';
            }
        } else {
            return alert.title;
        }


        // return css class based on alert type

    }



}
