import { ValidationService } from './vsb-providers/validator.service';
import { Validators, FormBuilder } from '@angular/forms';
import { AlertService } from './vsb-providers/alert.service';
import { AppSettings } from './vsb-providers/app.settings';
import { StorageService } from './vsb-providers/storage.service';
import { GlobalService } from './vsb-providers/global.service';
import { HttpParams } from '@angular/common/http';
import { DataService } from './vsb-providers/data.service';
import { Component, OnInit, AfterViewInit, ViewEncapsulation, NgZone, ChangeDetectorRef } from '@angular/core';
import {Router, NavigationStart, NavigationEnd} from '@angular/router';
import {Helpers} from "./helpers";
import { TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';


declare var $;
declare var vsb :any;

export let browserRefresh = false;

@Component({
  selector: 'body',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})





export class AppComponent implements OnInit {
	title = 'VMS';
	selectedLanguage = "";
	status_list : null;
	refreshSubscription: Subscription;
	passwort_change_form : any;

	constructor(private formBuilder: FormBuilder, private _router: Router, private translate: TranslateService, private appSettings : AppSettings, public storageService : StorageService, private alertService : AlertService, private dataService : DataService, public globalService : GlobalService) {


		this.passwort_change_form = this.formBuilder.group({
			passwort_alt: [''],
			passwort_neu: ['', Validators.compose([Validators.required, ValidationService.passwordValidator])],
			passwort_wiederholung: ['', Validators.compose([Validators.required, ValidationService.passwordValidator])]
		});


//		this.globalService.addCSPMetaTag();




		this.refreshSubscription = _router.events.subscribe((event) => {
			if (event instanceof NavigationStart) {
			  browserRefresh = !_router.navigated;
			  this.globalService.rerenderView = browserRefresh;

			  if (browserRefresh)
			  {
				this.globalService.rerenderView = true;
				this.globaleKonstanten();
			
				setTimeout(() => {
					this.globalService.rerenderView = false;

				}, 1000);

			  } else {
				this.globalService.rerenderView = false;
			  }
			}
			});


	}

	ngOnInit()
	{

	  
	  
	}

  ngAfterViewInit() {
	  
	setTimeout(() => {
		this.globaleKonstanten();
	}, 1000);
    // the lang to use, if the lang isn't available, it will use the current loader to get them

		this._router.events.subscribe((route) => {
			if (route instanceof NavigationStart) {
				Helpers.setLoading(true);
				Helpers.bodyClass('boxed-layout');
			}
			if (route instanceof NavigationEnd) {
				window.scrollTo(0, 0);
				Helpers.setLoading(false);

				// Initialize page: handlers ...
				Helpers.initPage();
			}

		});

		$('.scroller-activities').each(function(){
	        $(this).slimScroll({
	            height: '100%',
	            color: $(this).attr('data-color') || '#71808f',
	            railOpacity: '0.9',
	            size: '4px',
			});
			
	    });

	}
	
	setBenutzerSprache()
	{

		if (this.globalService.REF01.sprachcode != undefined)
		{
		$('.selectpicker').selectpicker('val', this.globalService.REF01.sprachcode);
		this.globaleKonstanten();
		}
	}

	languageChanged(value)
	{

		this.globalService.REF01.sprachcode = value;
	
			let params = new HttpParams();
			params = params.append("spracheid", value);
			params = params.append("loginid", this.globalService.REF01.login_benutzerid);
		
			this.dataService.call('BenutzerverwaltungView', 'updateUserSprache', params).subscribe((data) => {
	
				setTimeout(() => {
					this.translate.use(value);
					this.refresh();
					
					setTimeout(() => {
						this.globaleKonstanten();
					}, 1000);
					
				}, 400);
		
			})

		}


		refresh(){

		
			window.location.reload();


		}

		globaleKonstanten(){

			if (this.globalService.REF01.sprachcode == null && this.globalService.REF01.sprachcode == '')
			{
				return;
			}

			this.translate.use(this.globalService.REF01.sprachcode);
			
			setTimeout(() => {
				this.globalService.tabelle_localeText =   {
				noRowsToShow: this.translate.instant('AGGRID_KEINE_FAHRZEUGE_GEFUNDEN') ,
				group: this.translate.instant('AGGRID_GRUPPIERUNG'),
				equals: this.translate.instant('AGGRID_GLEICH'),
				notEqual: this.translate.instant('AGGRID_UNGLEICH'),
				contains: this.translate.instant('AGGRID_BEINHALTET'),
				notContains: this.translate.instant('AGGRID_BEINHALTET_NICHT'),
				pinColumn: this.translate.instant('AGGRID_SPALTE_ANHEFTEN'),
				valueAggregation: this.translate.instant('AGGRID_GRUPPIERUNG'),
				autosizeThiscolumn:this.translate.instant('AGGRID_AUTOM._GRÖSSENANPASSUNG_AKTUELLE_SPALTE') ,
				autosizeAllColumns: this.translate.instant('AGGRID_AUTOM._GRÖSSENANPASSUNG_ALLE_SPALTEN'),
				groupBy: this.translate.instant('AGGRID_GRUPPIEREN_NACH'),
				searchOoo: this.translate.instant('SUCHEN') + "...",
				ungroupBy: this.translate.instant('AGGRID_UNGRUPPIEREN_NACH'),
				resetColumns: this.translate.instant('AGGRID_SPALTENFILTER_ZURÜCKSETZEN'),
				andCondition: this.translate.instant('AGGRID_UND'),
				orCondition: this.translate.instant('AGGRID_ODER'),
				loadingOoo: this.translate.instant('AGGRID_DATEN_WERDEN_GELADEN'),
				expandAll: this.translate.instant('AGGRID_ALLEAUFKLAPPEN'),
				collapseAll:this.translate.instant('AGGRID_ALLESCHLIESSEN') ,
				startsWith:this.translate.instant('AGGRID_STARTET_MIT') ,
				endsWith: this.translate.instant('AGGRID_ENDET_MIT'),
				lessThan: this.translate.instant('AGGRID_KLEINER_ALS'),
				greaterThan: this.translate.instant('AGGRID_GRÖSSER_ALS'),
				lessThanOrEqual: this.translate.instant('AGGRID_KLEINER_GLEICH'),
				greaterThanOrEqual: this.translate.instant('AGGRID_GRÖSSER_GLEICH'),
				inRange: this.translate.instant('AGGRID_IM_BEREICH'),
				rowGroupColumnsEmptyMessage: this.translate.instant('AGGRID_ZIEHEN_SIE_DIE_SPALTE_ZUM_GRUPPIEREN_IN_DIESEN_BEREICH')
				  };
			}, 500);
			
		//alert(JSON.stringify(this.globalService.tabelle_localeText ))
		  }




		  passwort_aendern()
		  {

			$('#passwort_change_neu').modal('show');
		
			setTimeout(() => {
				$(".modal-backdrop").remove();
			}, 100);
			
			return;
		  }

		  sprachdateien_laden()
		  {
			let params = new HttpParams();
			this.dataService.call('BenutzerverwaltungView', 'update_alle_sprache_laden', params).subscribe((data) =>
			{
			
				  this.alertService.addToast_Info( this.translate.instant('INFO'), this.translate.instant('SPRACHDATEIEN_WURDEN_NEU_INITALISIERT'));

				  this.refresh();

			})
		  }



		  checkSamePasswort()
		  {

			if (this.passwort_change_form.controls.passwort_alt == undefined || this.passwort_change_form.controls.passwort_alt.value.trim() == '')
			{
				return false;
			}

		
			if (this.passwort_change_form.controls.passwort_neu != undefined)
			{
			  if (this.passwort_change_form.controls.passwort_neu.value == this.passwort_change_form.controls.passwort_wiederholung.value)
			  {
				return true;
			  }
			}
	  
			return false;
			
		  }
		  
	  




		  changePasswort()
		  {

			if (this.passwort_change_form.controls.passwort_alt == null || this.passwort_change_form.controls.passwort_alt.value.trim() == '')
			{
				return;
			}
	
			let params = new HttpParams();
			params = params.append("password_alt", encodeURIComponent(this.globalService.encrypt(this.passwort_change_form.controls.passwort_alt.value)));
			params = params.append("password",  encodeURIComponent(this.globalService.encrypt(this.passwort_change_form.controls.passwort_neu.value)));
			params = params.append("password_wdhl", encodeURIComponent(this.globalService.encrypt(this.passwort_change_form.controls.passwort_wiederholung.value)));
	
			
			this.dataService.call('App_Berechtigung', 'set_neu_password', params).subscribe((data) => {
	
				if (data != null)
				{


					if (!data.isSuccess)
					{
					this.alertService.addToast_Error( this.translate.instant("PASSWORT_AENDERN"), this.translate.instant("PASSWORT_AENDERN_NICHT_MOEGLICH_-_UEBERPRUEFEN_SIE_IHRE_ANGABEN"));
					return;
					}

					$('#passwort_change_neu').modal('show');

					setTimeout(() => {
						this.refresh();
					}, 400);

					return;

				}

			})

		  }
}
