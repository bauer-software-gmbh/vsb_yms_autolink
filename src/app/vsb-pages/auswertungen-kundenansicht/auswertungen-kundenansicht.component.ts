import { AlertService } from '../../vsb-providers/alert.service';
import { HttpParams } from '@angular/common/http';
import { ScriptLoaderService } from '../../_services/script-loader.service';
import { Component, OnInit, ViewChild, HostListener } from '@angular/core';
import { DataService } from '../../vsb-providers/data.service';
import { GlobalService } from '../../vsb-providers/global.service';
import { TranslateService } from '@ngx-translate/core';
import { NgxLoadingSpinnerService  } from '@k-adam/ngx-loading-spinner';
import {formatDate, registerLocaleData} from '@angular/common';
import localeDe from '@angular/common/locales/de';

declare var $;
declare var moment;

@Component({
  selector: 'app-fahrzeugaskunft',
  templateUrl: './auswertungen-kundenansicht.component.html',
  styleUrls: ['./auswertungen-kundenansicht.component.scss'],
})

export class AuswertungenKundenansicht implements OnInit {


@ViewChild('haupttabelleGrid') haupttabelleGrid;

@HostListener('window:resize', ['$event'])
onResize(event) {
  this.haupttabelleGrid.api.sizeColumnsToFit();
}

  getRowNodeId;
  rowGroupPanelShow;
  haupttabelle_defaultColDef;
  haupttabelle_columnTypes;
  haupttabelle_columnDefs;
  haupttabelle_rowData:any[];
  services_contextMenuItems;
  servicepakete_contextMenuItems;
  haupttabelle_contextMenuItems;
  hauptTabs_berechtigung : any;

  hauptTabs_speichern_berechtigung : any;
  hauptTabs_bearbeiten_berechtigung;
  readonly hauptTabs_ServicesPaket = 0;
  haupttabelle_selectedRow  = null;
  haupttabelle_gridApi;
  haupttabelle_gridColumnApi;
 // schadenfoto_modal = {'pictureUrl' : null,  'fileName' : '', 'FSZBEREI' : '', 'FSZPOS': '', 'SCHBEZEI' : ''};
 // zusatzbild_modal = {'pictureUrl': null, 'fileName' : '', 'HAPHAENR' : null,  'HAPSAART' : '', 'PARTEXT' : ''};

  schadenfoto_modal = {'pictureUrl' : null,  'fileName' : '', 'FSZBEREI' : '', 'FSZPOS': '', 'SCHBEZEI' : '', 'init' : null};
  zusatzbild_modal = {'pictureUrl': null, 'fileName' : '', 'HAPHAENR' : null,  'HAPSAART' : '', 'PARTEXT' : '', 'init' : null};

 referenznummer_tabheader = "";
  haupttabelle_anzahl_auftraege = "-";
  anzahl_rows = 0;

  haupttabelle_rowSelection;
  auswertungen_list = [];




  excelStyles;
  column_sql_filter = "";
  ignore_filter_sql = false;
  filter_save: any;
  refresh_button_disable = false;
  selectedAuswertung = null;

  constructor(private translate : TranslateService, private _script: ScriptLoaderService,public globalService : GlobalService, private dataService : DataService, private alertService : AlertService,
    private spinnerService: NgxLoadingSpinnerService ) {
    this.haupttabelle_rowSelection = "multiple";
    this.rowGroupPanelShow = "always";

    this.getRowNodeId = function(data) {
      return data.ROW_NUMBER;
    };

    registerLocaleData(localeDe, 'de');


  this.excelStyles = [
    {
      id: 'header',
      interior: {
        color: '#2a3a4c',
        pattern: 'Solid',

      },
      font: {
        bold: true,
        color: '#F5F5F5'
      }
    }
  ];



    this.haupttabelle_defaultColDef = {
      resizable: true,
      editable: false,
      sortable : true,
      floatingFilter : false,
      filterParams: {
        suppressAndOrCondition: true
    },
      enableRowGroup: true,
      suppressMenu: false
   
        };

    this.haupttabelle_columnTypes = {

      euDateColumn: {
            valueFormatter: euCellRenderer,
            filterParams:{

              // provide comparator function
              comparator: function (filterLocalDateAtMidnight, cellValue) {
                  var dateAsString = cellValue;
                  if (dateAsString == null) return 0;

                  // In the example application, dates are stored as dd/mm/yyyy
                  // We create a Date object for comparison against the filter date
                  var dateParts = dateAsString.split("-");
                  var day = Number(dateParts[2]);
                  var month = Number(dateParts[1]) - 1;
                  var year = Number(dateParts[0]);


                  var cellDate = new Date(year,month,day);
                if (cellDate < filterLocalDateAtMidnight) {
                  return -1;
                 } else if (cellDate > filterLocalDateAtMidnight) {

                      return 1;
                  } else {

                      return 0;
                  }
              }
          }

        }
      }


    this.haupttabelle_contextMenuItems = (params) =>
    {
      return [];
   };

  }




  ngOnInit() {

//    this._script.load('./assets/js/scripts/form-plugins.js');
    //let PROGRAMM_AuswertungenKundenansicht = 61;


   // this.getProgsBerechtigungForUser(PROGRAMM_AuswertungenKundenansicht)


   setTimeout(()=> {


    //    this.set_HauptTabelle();

        }, 100);
    }




  ngAfterViewInit(): void {

    this.getAuswertungenList();


  }


  set_HauptTabelle() {


this.spinnerService.show();


    let params = new HttpParams();
    params = params.append("column_sql_filter", encodeURIComponent(this.globalService.encrypt(this.column_sql_filter)));
    params = params.append("name", this.selectedAuswertung)
    this.dataService.call('AuswertungenTableView', 'getHauptTabelle_NEU', params).subscribe((data) => {

     // this.haupttabelleGrid.api.hideOverlay();
      this.refresh_button_disable = false;


      if (data != null)
      {

        console.log("HAUPTABFRAGE");
        console.log(data);


        for (let columndef of data.columndef)
        {

          columndef.headerName = this.translate.instant(columndef.field);


          if (columndef.field == "ROW_NUMBER")
          {
            columndef.hide = true;
          }

          if (columndef.field.includes("FGNR"))
          {
            columndef.minWidth = 200;
          //  columndef.cellClass =  "cis_fahrgestellnummer";
            columndef.sortable = "true";
            columndef.filterParams = {
              textCustomComparator: function (filter, value, filterText) {
                var filterTextLoweCase = filterText.toLowerCase();
                var valueLowerCase = value.toString().toLowerCase().trim();

                this.ignore_filter_sql = true;

                switch (filter) {
                  case 'contains':
                     const filterValuesToInclude = filterTextLoweCase.split(';');
                   return value => filterValuesToInclude.some(element => valueLowerCase.includes(element));

                  case 'notContains':
                    const filterValuesToExclude = filterTextLoweCase.split(';');
                    return value => !(filterValuesToExclude.some(element => valueLowerCase.includes(element)));
                  case 'equals':
                    const filterValuesEquals = filterTextLoweCase.split(';');
                    return value => !(filterValuesEquals.some(element => valueLowerCase === element));

                  case 'notEqual':
                    const filterValuesNotEquals = filterTextLoweCase.split(';');
                    return value => !(filterValuesNotEquals.some(element => valueLowerCase !== element));
                  case 'startsWith':
                    return valueLowerCase.indexOf(filterTextLoweCase) === 0;
                  case 'endsWith':
                    var index = valueLowerCase.lastIndexOf(filterTextLoweCase);
                    return index >= 0 && index === (valueLowerCase.length - filterTextLoweCase.length);
                  default:
                    // should never happen
                    console.warn('invalid filter type ' + filter);
                    return false;
                }
              }
            }



          }


          if (columndef.field.includes("REFNR"))
          {
            columndef.maxWidth = 120;
          }
  
          if (columndef.field.includes("HERST"))
          {
            columndef.maxWidth = 85;
          }
  
          if (columndef.field == "FZGTYPBE")
          {
            columndef.minWidth = 180;
          }
  
          if (columndef.field.includes("LIELA"))
          {
            columndef.maxWidth = 80;
          }
  
  
          if (columndef.field.includes("LIEPL"))
          {
            columndef.maxWidth = 80;
          }

  
          if (columndef.field.includes("REIHE"))
          {
            columndef.maxWidth = 80;
          }
  
          if (columndef.field.includes("PLATZ"))
          {
            columndef.maxWidth = 80;
          }


        }
        this.haupttabelle_columnDefs = data.columndef;
        this.haupttabelleGrid.api.setColumnDefs(data.columndef);


         this.addFilterChangeEvent();


         if (this.haupttabelleGrid.api !== undefined)
         {
         var filters = this.haupttabelleGrid.api.getFilterModel();
         }
         
         console.log(filters);

        this.haupttabelleGrid.api.setRowData(data.rowdata);

         this.haupttabelleGrid.api.setFilterModel(filters);
    //    this.get_Status();

        setTimeout(() => {
         this.onresize(this.haupttabelleGrid.api, this.haupttabelleGrid.columnApi, this.haupttabelle_columnDefs);
        }, 200);

       this.haupttabelle_anzahl_auftraege =   this.haupttabelleGrid.api.getDisplayedRowCount();
       this.anzahl_rows =   this.haupttabelleGrid.api.getDisplayedRowCount();

      }

    })
  }


  
  toggleFloatingFilter()
  {
    this.haupttabelleGrid.api.setFilterModel(null);


    this.haupttabelle_defaultColDef.floatingFilter =  !this.haupttabelle_defaultColDef.floatingFilter;

    this.haupttabelle_columnDefs.forEach((colDef, index) => {
    colDef.floatingFilter = !colDef.floatingFilter;
  });


  setTimeout(() => {
    this.haupttabelleGrid.api.setColumnDefs( this.haupttabelle_columnDefs);
    this.haupttabelleGrid.api.refreshHeader();
  }, 10); 
  }




  getAuswertungenList()
  {
    let params = new HttpParams();
    this.dataService.call('AuswertungenTableView', 'getAuswertungenList', params).subscribe((data) =>
    {
      if (data != null)
      {

        console.log(data);
        this.auswertungen_list = data.namen_all_list;

        setTimeout(() => {
          $('.selectpicker').selectpicker('refresh');

        }, 200);

      }
    })
  }


  isAuswertungPickerDisabled()
  {

    setTimeout(() => {
      $('.selectpicker').selectpicker('refresh');

    }, 150);

    if (this.selectedAuswertung == null)
    {
      alert("true");
      return true;
    }

    alert("false");
    return false;
  }


auswertungSelected()
{
  this.haupttabelleGrid.api.setFilterModel(null);
  this.set_HauptTabelle();
}


  getProgsBerechtigungForUser(prg_id_nr) {
    let params = new HttpParams();
    params = params.append("prg", prg_id_nr)
    this.dataService.call('BerechtigungGlobalView', 'berechtigung_get_value', params).subscribe((data) => {

      if (data != null)
      {
        this.hauptTabs_berechtigung = data[4];
        this.hauptTabs_bearbeiten_berechtigung = data[21];

    //    console.log("Berechtigung" + this.hauptTabs_bearbeiten_berechtigung);

       // this.selectedTab = parseInt(this.hauptTabs_berechtigung.indexOf("1"));
       // $('[href="#tab-' + this.selectedTab + '"]').tab('show');
      }
    })
  }



  refreshHaupttabelle()
  {
    this.haupttabelle_selectedRow = null;

    this.haupttabelleGrid.api.deselectAll();

     this.set_HauptTabelle();
  }


  onExcelExport(only_selected) {


    if (this.selectedAuswertung == null)
    {
      return;
    }

    var timeDate = formatDate(new Date(), 'yyyy.MM.dd_hh.mm.ss', 'de');

     console.log(this.haupttabelle_columnDefs);

    var params = {
      fileName: "YMS_" + this.translate.instant("AUSWERTUNGEN") + "_" + this.selectedAuswertung + "_" + timeDate + ".xlsx",
      sheetName: this.translate.instant("AUSWERTUNGEN"),
      onlySelected: only_selected
    }

    this.haupttabelleGrid.api.exportDataAsExcel(params);
  }



  onFilterTextBoxChanged()
  {
    var tmpObject = <HTMLInputElement> document.getElementById("filter-text-box");
    this.haupttabelleGrid.api.setQuickFilter(tmpObject.value);
  }



  onresize(gridApi, gridColumnApi, columnsDef) {
    if (gridApi.getColumnDefs().length < 13) {
      setTimeout(() => {
        gridApi.sizeColumnsToFit();
      }, 12);
}}






addFilterChangeEvent()
{

  setTimeout(() => {


    this.haupttabelleGrid.api.eventService.addEventListener('filterChanged', (e) => {

      let sql_where_filter  = "";
      let filterText = "";

      var filters = this.haupttabelleGrid.api.getFilterModel();

      if (this.ignore_filter_sql ||  JSON.stringify(filters) == JSON.stringify(this.filter_save) || this.refresh_button_disable == true)
      {
        this.ignore_filter_sql = false;
        return;
      }


      this.filter_save = this.haupttabelleGrid.api.getFilterModel();


      console.log(filters);

      Object.keys(filters).forEach(key => {


        key = key.split("_")[0];

        let filter = filters[key];

        filterText = filter["filter"];


        if (filter["filterType"] == "text")
        {

          filterText = filter["filter"].replace(/'/g, "&quote").replace("DELETE", "").replace("UPDATE", "").replace("INSERT", "").replace("FROM", "").replace("DROP", "").replace("FROM", "").replace("ALTER", "").replace(",", "   ").replace("/","   ");

          switch (filter["type"]) {
            case 'contains':  {

              let fzgfgnr_array;

              if (key == 'FZDFGNR')
              {
                filterText = filterText.replace(/\s\s+/g, ' ').replace(/[^a-zA-Z0-9 ]/g, "").replace(/ /g, ";");

                fzgfgnr_array = filterText.split(";");
                if (fzgfgnr_array.length == 1)
                {
                  if (filterText.length == 17)
                  {
                  sql_where_filter += " AND "  + "UPPER(" + key + ")" + " = '" + this.globalService.removeCharacters(filterText.toUpperCase(), 17)  + "' ";
                  } else {
                    sql_where_filter += " AND "  + "UPPER(" + key + ")" + " LIKE '%" + this.globalService.removeCharacters(filterText.toUpperCase(), 17)  + "%' ";
                  }
                } else {

                  sql_where_filter += " AND (  UPPER(" + key + ")" + " = '" +  this.globalService.removeCharacters(fzgfgnr_array[0].toUpperCase(), 17)  + "' ";


                  for (var i = 1; i < fzgfgnr_array.length; i++) {
                    sql_where_filter += " OR UPPER(" + key + ")" + " = '" +  this.globalService.removeCharacters(fzgfgnr_array[i].toUpperCase(), 17)  + "' ";
                  }

                  sql_where_filter += ") ";
                }

              } else {

                if (filterText.length == 17)
                {
                sql_where_filter += " AND "  + "UPPER(" + key + ")" + " = '" + this.globalService.removeCharacters(filterText.toUpperCase(), 17)  + "' ";
                } else {
                  sql_where_filter += " AND "  + "UPPER(" + key + ")" + " LIKE '%" + this.globalService.removeCharacters(filterText.toUpperCase(), 17)  + "%' ";
                }
              }
              break;
            }
           case 'notContains': {
            let fzgfgnr_array;

            if (key == 'FZDFGNR')
            {
              filterText = filterText.replace(/\s\s+/g, ' ').replace(/[^a-zA-Z0-9 ]/g, "").replace(/ /g, ";");

              fzgfgnr_array = filterText.split(";");

              if (fzgfgnr_array.length == 1)
              {
                sql_where_filter += " AND "  + "UPPER(" + key + ")" + " NOT LIKE '%" + this.globalService.removeCharacters(fzgfgnr_array[0].toUpperCase(), 17) + "%' ";
              } else {

                sql_where_filter += " AND ("  + "UPPER(" + key + ")" + " NOT LIKE '%" + this.globalService.removeCharacters(fzgfgnr_array[0].toUpperCase(), 17) + "%' ";


                for (var i = 1; i < fzgfgnr_array.length; i++) {
                  sql_where_filter += " OR "  + "UPPER(" + key + ")" + " NOT LIKE '%" + this.globalService.removeCharacters(fzgfgnr_array[i].toUpperCase(), 17) + "%' ";
                }

                sql_where_filter += ") ";
              }
            } else {
             sql_where_filter += " AND " + "UPPER(" + key + ")" + " NOT LIKE '%" +this.globalService.removeCharacters(filterText.toUpperCase(), 17)  + "%' ";
            }

             break;
          }
           case 'equals': {

            let fzgfgnr_array;

            if (key == 'FZDFGNR')
            {
              filterText = filter["filter"].replace(/\s\s+/g, ' ').replace(/[^a-zA-Z0-9 ]/g, "").replaceAll(' ', ";");

              fzgfgnr_array = filterText.split(";");

              if (fzgfgnr_array.length == 1)
              {
                sql_where_filter += " AND  UPPER(" + key + ")" + " = '" + this.globalService.removeCharacters(fzgfgnr_array[0].toUpperCase(), 17)  + "' ";
              } else {

                sql_where_filter += " AND (  UPPER(" + key + ")" + " = '" +  this.globalService.removeCharacters(fzgfgnr_array[0].toUpperCase(), 17)  + "' ";


                for (var i = 1; i < fzgfgnr_array.length; i++) {
                  sql_where_filter += " OR UPPER(" + key + ")" + " = '" +  this.globalService.removeCharacters(fzgfgnr_array[i].toUpperCase(), 17)  + "' ";
                }

                sql_where_filter += ") ";
              }
            } else {
              sql_where_filter += " AND " + "UPPER(" + key + ")" + " = '" +  this.globalService.removeCharacters(filterText.toUpperCase(), 17)  + "' ";
            }

               break;
            }
           case 'notEqual': {

            let fzgfgnr_array;

            if (key == 'FZDFGNR')
            {
              filterText = filter["filter"].replace(/\s\s+/g, ' ').replace(/[^a-zA-Z0-9 ]/g, "").replaceAll(' ', ";");

              fzgfgnr_array = filterText.split(";");

              if (fzgfgnr_array.length == 1)
              {
                sql_where_filter += " AND  UPPER(" + key + ")" + " <> '" + this.globalService.removeCharacters(fzgfgnr_array[0].toUpperCase(), 17) + "' ";
              } else {

                sql_where_filter += " AND (  UPPER(" + key + ")" + " <> '" + this.globalService.removeCharacters(fzgfgnr_array[0].toUpperCase(), 17) + "' ";


                for (var i = 1; i < fzgfgnr_array.length; i++) {
                  sql_where_filter += " OR UPPER(" + key + ")" + " <> '" + this.globalService.removeCharacters(fzgfgnr_array[i].toUpperCase(), 17) + "' ";
                }

                sql_where_filter += ") ";
              }
            } else {
              sql_where_filter += " AND " + "UPPER(" + key + ")" + " <> '" + this.globalService.removeCharacters(filterText.toUpperCase(), 17)  + "' ";
            }
              break;
           }
           case 'startsWith':
           {
           sql_where_filter += " AND "  + "UPPER(" + key + ")" + " LIKE '%" + this.globalService.removeCharacters(filterText.toUpperCase(), 17) + "' ";
           break;
           }
           case 'endsWith':
            {  sql_where_filter += " AND " + "UPPER(" + key + ")" + " LIKE '%" + this.globalService.removeCharacters(filterText.toUpperCase(), 17) + "' ";
            }
            default: {
            console.log("XXXX");
            }
          }
        }
          if (filter["filterType"] == "number")
          {
            switch (filter["type"]) {
              case 'equals':  {
                sql_where_filter += " AND " + key + " = " + filterText + " ";
                break;
              }
             case 'notEquals': {
             sql_where_filter += " AND " + key + " <> " + filterText + " ";
              break;
            }
             case 'lessThan': {
              sql_where_filter += " AND " + key + " < " + filterText + " ";
              break;
           }

           case 'lessThanOrEqual': {
            sql_where_filter += " AND " + key + " <= " + filterText + " ";
            break;
         }

           case 'greaterThan': {
              sql_where_filter += " AND " + key + " > " + filterText + " ";
              break;
          }

          case 'greaterThanOrEqual': {
            sql_where_filter += " AND " + key + " >= " + filterText + " ";
            break;
        }
            case 'inRange': {
              sql_where_filter += " AND (" + key + " >= " + filterText + " AND " + key + " <= " + filter["filterTo"] + ") ";
              break;
          }

              default: {
              console.log("XXXX");
              }

          }

        }

        if (filter["filterType"] == "date")
        {
          switch (filter["type"]) {
            case 'equals':  {
              sql_where_filter += " AND " + key + " = '" + moment(filter["dateFrom"]).format('DD.MM.YYYY') + "' ";
              break;
            }
           case 'notEquals': {
           sql_where_filter += " AND " + key + " <> '" + moment(filter["dateFrom"]).format('DD.MM.YYYY') + "' ";
            break;
          }
           case 'lessThan': {
            sql_where_filter += " AND " + key + " < '" + moment(filter["dateFrom"]).format('DD.MM.YYYY') + "' ";
            break;
         }

         case 'greaterThan': {
            sql_where_filter += " AND " + key + " > '" + moment(filter["dateFrom"]).format('DD.MM.YYYY') + "' ";
            break;
        }
          case 'inRange': {



            sql_where_filter += " AND (" + key + " >= '" + moment(filter["dateFrom"]).format('DD.MM.YYYY') + "' AND " + key + " <= '" + moment(filter["dateTo"]).format('DD.MM.YYYY') + "') ";
            break;
        }

            default: {
            console.log("XXXX");
            }

        }

      }

    });


     this.haupttabelleGrid.api.showLoadingOverlay();
     this.refresh_button_disable = true;

    this.column_sql_filter = sql_where_filter;
    this.ignore_filter_sql = true;
    this.refreshHaupttabelle();

    return;
  }, 1000);

  });




}





}



function  euCellRenderer(params) {


  if (params.value !== undefined)
  {

  if (params.value == '0001-01-01')
  {
    return "-";
  }
  return moment(params.value).format('DD.MM.YYYY');
  }
}

function euDateFormatter(params)
{

  return   params.value.substring(8,10) + "." + params.value.substring(5,7) + "."  +  params.value.substring(0,4);
}



