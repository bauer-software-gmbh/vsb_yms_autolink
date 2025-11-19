import { AppSettings } from './../../vsb-providers/app.settings';
import { NgxLoadingSpinnerService  } from '@k-adam/ngx-loading-spinner';
import { GlobalService } from './../../vsb-providers/global.service';
import { HttpParams } from '@angular/common/http';
import { DataService } from './../../vsb-providers/data.service';
import { Component, ViewChild, OnInit, AfterViewInit } from '@angular/core';
import { ScriptLoaderService } from '../../_services/script-loader.service';
import { MbscRangeOptions } from '@mobiscroll/angular';
import { mobiscroll } from '@mobiscroll/angular';
import { BaseChartDirective } from 'ng2-charts';

declare var Chart: any;

declare var $: any;
mobiscroll.settings = {
  theme: 'ios',
  lang: 'de',
  themeVariant: 'light'
};

const now = new Date();

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
})
export class HomeComponent implements OnInit {

  @ViewChild('inlineCalendar_transport') inlineCalendar_transport : any;
  @ViewChild('BaseChartDirective') chart: any;

  ctx: any;
  rangeInline = [null, null];
  loading = true;
  data_transport: any;
  hide_zeitraum_tab = true;
  anzahl_fahrzeuge = "";
  options_transport: any;
  berechtigung_tabs : any;
  data_gebiete: any;
  statistik__ein_jahr_labels = [];
  anzahl_letzte_7_tage = 0;
  statistik__wochen_labels = [];
  statistik__ein_jahr_datasets = [];
  statistik__wochen_datasets = [];
        
        
 
  options_gebiete: any;
  

  rangeInlineSettings: MbscRangeOptions = {
    display: 'inline',
    layout: 'liquid',

    onSet: (event) => {

      if (this.rangeInline[0] != null && this.rangeInline[1] != null)
      {

        this.getStatistik_Zeitraum(this.rangeInline[0], this.rangeInline[1]);
        
      }

    }

};


  data_absenderorte: any;
  options_absenderorte: any;

  constructor( private _script: ScriptLoaderService, public appSettings : AppSettings, private dataService : DataService, public globalService : GlobalService, private spinnerService : NgxLoadingSpinnerService ) { }

  ngOnInit() {


    mobiscroll.settings.lang = this.globalService.REF01.sprachcode.toLowerCase();

    this.getStatistik_Transport('01');
    this.getStatistikDiesesJahr('03');
    let PROGRAMM_Startseite = 38;
    this.getProgsBerechtigungForUser(PROGRAMM_Startseite);
  }


  getProgsBerechtigungForUser(prg_id_nr) {
    let params = new HttpParams();
    params = params.append("prg", prg_id_nr)
    this.dataService.call('BerechtigungGlobalView', 'berechtigung_get_value', params).subscribe((data) => {

      if (data != null)
      {
        this.berechtigung_tabs = data[4];
        this._script.load('./assets/js/scripts/dashboard_blog.js');

        if (this.berechtigung_tabs.charAt(1) == 1)
        {
          this.getAnzahlFahrzeuge();
        }
        setTimeout(() => 
        {
          var inlineCalenderElement = <HTMLElement>document.querySelector(".mbsc-fr");
          inlineCalenderElement.style.setProperty('pointer-events', 'none', 'important');

        }, 200)
      }
    })
  }


  getStatistik_Transport(idNr) {
 
    this.loading = true;
    let params = new HttpParams();
    
    this.dataService.call('ChartJsBean', 'getStatistic' + idNr, params).subscribe((data) => {
      this.loading = false;

      if (data != null)
      {

        this.statistik__wochen_labels = data.labels;
        this.statistik__wochen_datasets = data.datasets;
        
        var array_dataset = [];
        array_dataset.push(this.statistik__wochen_datasets[0]);

       
        var array_diese_woche = this.statistik__wochen_datasets[0].data;

        this.anzahl_letzte_7_tage = 0;
        for (let i = 0; i < array_diese_woche.length; i++) {
        this.anzahl_letzte_7_tage += parseInt(array_diese_woche[i]);
        }

        this.data_transport = 
        {
        labels: this.statistik__wochen_labels,
        datasets: array_dataset
        }

      this.options_transport = {
          
        responsive: true,
        maintainAspectRatio: true,
        showScale: false,
        scales: {
            xAxes: [{
               stacked: true,
                gridLines: {
                    display: false,
                },
            }],
            yAxes: [{
              stacked:true,
              ticks: {
                beginAtZero: true,
                callback: function(value) {if (value % 1 === 0) {return value;}}
              },       
                gridLines: {
                    display: false,
                    drawBorder: false,
                },
            }]
        },
        legend: {
          filter: function(legendItem, data) {
         
            if (legendItem.datasetIndex === 0) {
              return false;
            }
           return true;
           }
          ,

        display: false,  
        fontSize: 6,
            labels: {
                boxWidth: 2
            }
        },
      }

          }

        })
  }

  getAnzahlFahrzeuge() {
    let params = new HttpParams();
    this.dataService.call('ChartJsBean', 'getAnzahlFahrzeugeAufPlatz', params).subscribe((data) => {

      if (data != null) {
        this.anzahl_fahrzeuge = data.anzahl_fahrzeuge;
      }
    })

  }


  getStatistik_Zeitraum(von, bis) {
 
    this.loading = true;

    this.spinnerService.show();
    // this.removeData(this.chartjsObj01);
    let params = new HttpParams();
    params = params.append("von", von);
    params = params.append("bis", bis);
    
    this.dataService.call('ChartJsBean', 'getStatistic04', params).subscribe((data) => {
    //  console.log(data) ;     

      this.spinnerService.hide();
      if (data != null)
      {
        
        var array_dataset = [];
        array_dataset.push(data.datasets[0]);
  
       
        this.data_transport = 
        {
        labels: data.labels,
        datasets: array_dataset
        }


        this.chart.chart.update();

        }
        })
  }


  
  getStatistikDiesesJahr(idNr) {
 
    this.loading = true;
    // this.removeData(this.chartjsObj01);
    let params = new HttpParams();
    params = params.append("test", "value")

    this.dataService.call('ChartJsBean', 'getStatistic' + idNr, params).subscribe((data) => {
     

   //   console.log(data) ;     
      this.loading = false;

      if (data != null)
      {
        this.statistik__ein_jahr_labels = data.labels;
        this.statistik__ein_jahr_datasets  = data.datasets;
        }
        })
  }




  changeTransporteAnsicht(index)
  {
    this.chart.chart.clear();
    this.inlineCalendar_transport.instance.clear();
    

    if (index == 3)
    {
      this.data_transport = 
      {
      labels: [],
      datasets: []
      }

      this.chart.chart.update();
      
      var inlineCalenderElement = <HTMLElement>document.querySelector(".mbsc-fr");
      inlineCalenderElement.style.pointerEvents = "";
      this.hide_zeitraum_tab = false;
 
    } else { this.hide_zeitraum_tab = true
     var inlineCalenderElement = <HTMLElement>document.querySelector(".mbsc-fr");
      inlineCalenderElement.style.setProperty('pointer-events', 'none', 'important');
    }

    if (index == 0)
    {

      var array_dataset = [];
      array_dataset.push(this.statistik__wochen_datasets[0]);

     
      this.data_transport = 
      {
      labels: this.statistik__wochen_labels,
      datasets: array_dataset
      }


      //this.chart.chart.data.labels.push(this.statistik__wochen_labels);
      //this.chart.chart.dataset.data.push(this.statistik__wochen_datasets[0]);
    }

    if (index == 1)
    {
 
      var array_dataset = [];
      array_dataset.push(this.statistik__wochen_datasets[1]);

     
      this.data_transport = 
      {
      labels: this.statistik__wochen_labels,
      datasets: array_dataset
      }

    }


    if (index == 2)
    {
      var array_dataset = [];
      array_dataset.push(this.statistik__ein_jahr_datasets[0]);

     
      this.data_transport = 
      {
      labels: this.statistik__ein_jahr_labels,
      datasets: array_dataset
      }

    }

    this.chart.chart.update();
    
  }

  
  refreshEasyPieChart() {
    $('#easypitest').data('easyPieChart').update("100");
  }


}
