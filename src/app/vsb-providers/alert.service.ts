import { Alert, AlertType } from './../vsb-components/AlertComponent/alert';
import { Injectable } from '@angular/core';
import { Router, NavigationStart } from '@angular/router';
import { Observable } from 'rxjs';
import { Subject } from 'rxjs/Subject';
import { ToastaService, ToastaConfig, ToastOptions } from 'ngx-toasta';
 

@Injectable()
export class AlertService {
    private subject = new Subject<Alert>();
    private keepAfterRouteChange = false;
 
    constructor(private router: Router, 
        private toastaService:ToastaService,
        private toastaConfig: ToastaConfig
        )  {
        // clear alert messages on route change unless 'keepAfterRouteChange' flag is true
        router.events.subscribe(event => {
            if (event instanceof NavigationStart) {
                if (this.keepAfterRouteChange) {
                    // only keep for a single route change
                    this.keepAfterRouteChange = false;
                } else {
                    // clear alert messages
                    this.clear();
                }
            }
        });

        this.toastaConfig.position = "top-fullwidth";
     }
 
    getAlert(): Observable<any> {
        return this.subject.asObservable();
    }
 
    success(message: string, title = null, keepAfterRouteChange = false) {
        this.alert(AlertType.Success, message, title, keepAfterRouteChange);
    }
 
    error(message: string, title = null, keepAfterRouteChange = false) {
        this.alert(AlertType.Error, message,title, keepAfterRouteChange);
    }


 
    info(message: string, title = null, keepAfterRouteChange = false) {
        this.alert(AlertType.Info, message,title, keepAfterRouteChange);
    }
 
    warn(message: string, title = null, stringkeepAfterRouteChange = false) {
        this.alert(AlertType.Warning, message,title, stringkeepAfterRouteChange);
    }
 
    alert(type: AlertType, message: string, title = null, keepAfterRouteChange = false) {
        this.keepAfterRouteChange = keepAfterRouteChange;
        this.subject.next(<Alert>{ type: type, title : title, message: message });
    }
 

    addToast_Success(title_text, message_text)
    {

        if (title_text == "")
        {
            title_text = "Erfolgreich";
        }
    
        // Or create the instance of ToastOptions
        var toastOptions:ToastOptions = {
            title: title_text,
            msg: message_text,
            showClose: true,
            timeout: 5000,
            theme: 'bootstrap',
           };
        // Add see all possible types in one shot
        this.toastaService.success(toastOptions);
    }

    addToast_Warning_timeout(title_text, message_text, timeout)
    {
 
        if (title_text == null)
        {
            title_text = "Warnung";
        }
   
        // Or create the instance of ToastOptions
        var toastOptions:ToastOptions = {
            title: title_text,
            msg: message_text,
            showClose: true,
            timeout: timeout,
            theme: 'bootstrap',
           };
        // Add see all possible types in one shot
        this.toastaService.warning(toastOptions);
    }

    
    addToast_Error(title_text, message_text)
    {
        message_text = message_text.replace('---', '');

        message_text = message_text.replaceAll('---', ' </br> ');  

        if (title_text == '')
        {
            title_text = "Fehler";
        }
    
        // Or create the instance of ToastOptions
        var toastOptions:ToastOptions = {
            title: title_text,
            msg: message_text,
            showClose: true,
            timeout: 8000,
            theme: 'bootstrap',
           };

        this.toastaService.error(toastOptions);
    }


    
    addToast_Warning(title_text, message_text)
    {

        if (title_text == null)
        {
            title_text = "Warnung";
        }
    
        // Or create the instance of ToastOptions
        var toastOptions:ToastOptions = {
            title: title_text,
            msg: message_text,
            showClose: true,
            timeout: 5000,
            theme: 'bootstrap',
           };
        // Add see all possible types in one shot
        this.toastaService.warning(toastOptions);
    }

    addToast_Info(title_text, message_text)
    {

        if (title_text == '')
        {
            title_text = "Info";
        }
    
        // Or create the instance of ToastOptions
        var toastOptions:ToastOptions = {
            title: title_text,
            msg: message_text,
            showClose: true,
            timeout: 5000,
            theme: 'bootstrap',
           };
        // Add see all possible types in one shot
        this.toastaService.info(toastOptions);
    }

    
    clear() {
        // clear alerts
        this.subject.next();
    }
}