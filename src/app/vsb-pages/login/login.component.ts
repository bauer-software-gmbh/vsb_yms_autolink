import { TranslateService } from '@ngx-translate/core';
import { AppComponent } from './../../app.component';
import { DataService } from './../../vsb-providers/data.service';
import { ValidationService } from './../../vsb-providers/validator.service';
import { HttpParams } from '@angular/common/http';
import { GlobalService } from './../../vsb-providers/global.service';
import { AlertService } from './../../vsb-providers/alert.service';

import { ActivatedRoute, Router } from '@angular/router';
import { Component, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { NgxLoadingSpinnerService  } from '@k-adam/ngx-loading-spinner';
import { FormBuilder, Validators, FormControl } from '@angular/forms';

declare var $: any;


@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
})
export class LoginComponent implements OnInit {

  model: any = {};
  user : any;
  error = null;
  login_form : any;
  passwort_change_form : any;
  loading = false;
  private sub: any;

  constructor( private route: ActivatedRoute,
    private router: Router,
    private spinnerService: NgxLoadingSpinnerService ,
    private dataService : DataService,
    private appComponent : AppComponent,
    private formBuilder: FormBuilder,
    private alertService : AlertService,
    public globalService : GlobalService,
    private translate : TranslateService
  ) {


   }


   ngAfterViewInit()
{

 console.log("ngAfterViewInit");
 console.log("removeActiveSession");
   
  this.dataService.removeActiveSession().subscribe(
    (data) => {


      //this.globalService.deleteToken();
    },
    (err) => {
    }
  ) 

}

  ngOnInit() {

    //$('.quick-sidebar').backdrop();

	   var lang = window.navigator.languages ? window.navigator.languages[0] : null;

    lang = lang ||
     window.navigator.language ||
     window.navigator['browserLanguage'] ||
     window.navigator['userLanguage']

    if (lang.indexOf('-') !== -1)
        lang = lang.split('-')[0];

    if (lang.indexOf('_') !== -1)
        lang = lang.split('_')[0];

    if (lang == null || lang.trim() == '')
    {
      lang = "DE";
    }
		this.translate.setDefaultLang(lang.toUpperCase());

    this.login_form = this.formBuilder.group({
      input_name: ['', [Validators.required, Validators.maxLength(10)]],
      input_pass: ['', [Validators.required, Validators.maxLength(15)]],
    });


    this.passwort_change_form = this.formBuilder.group({
      passwort_neu: ['', Validators.compose([Validators.required, ValidationService.passwordValidator])],
      passwort_wiederholung: ['', Validators.compose([Validators.required, ValidationService.passwordValidator])]
  });




    $('body').addClass('empty-layout');

//    alert("removeActiveSession");

    }


    checkSamePasswort()
    {

      if (this.passwort_change_form.controls.passwort_neu != undefined)
      {
        if (this.passwort_change_form.controls.passwort_neu.value == this.passwort_change_form.controls.passwort_wiederholung.value)
        {
          return true;
        }
      }

      return false;

    }



  login() {
    this.spinnerService.show();

    this.alertService.clear();

    if (this.login_form.valid) {

      this.dataService.login(this.login_form.value.input_name, this.login_form.value.input_pass).subscribe(
        (data) => {

          let jsonData = JSON.parse(data);
          


       //   alert(data);

          this.spinnerService.hide();

          if (jsonData.hasOwnProperty('login_error'))
          {
              if (jsonData.login_error == 'set_bitte_passwort')
              {
                   $('#passwort_change').modal('show');
                    return;
              }

          }

          if (jsonData.hasOwnProperty('error_permission'))
          {
            this.alertService.error(jsonData.error_permission);
            return;
          }

          if (jsonData.hasOwnProperty('error'))
          {
            this.alertService.error(jsonData.error);
            return;
          }


          jsonData = JSON.parse(this.globalService.decrypt(jsonData.REF01));

          this.globalService.saveToken(jsonData.auth_token);
          this.appComponent.globaleKonstanten();
          this.router.navigate(['/platztool']);

        },
        (err) => {
         this.spinnerService.hide();
         this.alertService.error("Es besteht keine Verbindung zum Server");

        }

      )

    }

  }



  changePasswort()
  {
    this.dataService.change_passwort_first_login( this.login_form.value.input_name,  this.passwort_change_form.value.passwort_neu, this.passwort_change_form.value.passwort_wiederholung).subscribe((data) => {

      if (data != null)
      {

        let jsonData = JSON.parse(data);

        if (jsonData.hasOwnProperty('login_error'))
        {


        }


        if (jsonData.hasOwnProperty('error_permission'))
        {
          this.alertService.error(jsonData.error_permission);
          return;
        }

        $('#passwort_change').modal('hide');

        jsonData = JSON.parse(this.globalService.decrypt(jsonData.REF01));

        this.globalService.saveToken(jsonData.auth_token);
     //   this.saveUserSettings(jsonData);
        this.router.navigate(['/platztool']);


        setTimeout(() => {
        this.alertService.addToast_Success(this.translate.instant('PASSWORT_FESTGELEGT'), this.translate.instant('PASSWORT_ERFOLGREICH_IM_SYSTEM_HINTERLEGT!')) ;
        }, 500);


      }
    })
  }


  clear()
  {
    this.alertService.clear();
  }

  ngOnDestroy() {
    $('body').removeClass('empty-layout');
  }

}
