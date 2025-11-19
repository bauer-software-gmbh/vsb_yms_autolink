import { RowNode } from 'ag-grid-community';
import { MbscCalendarOptions } from '@mobiscroll/angular';
import { NgxLoadingSpinnerService  } from '@k-adam/ngx-loading-spinner';
import { AlertService } from '../../vsb-providers/alert.service';
import { HttpParams } from '@angular/common/http';
import { ScriptLoaderService } from '../../_services/script-loader.service';
import { Component, OnInit, ViewChild, HostListener } from '@angular/core';
import { DataService } from '../../vsb-providers/data.service';
import {formatDate, registerLocaleData} from '@angular/common';
import localeDe from '@angular/common/locales/de';
import { GlobalService } from '../../vsb-providers/global.service';
import { TranslateService } from '@ngx-translate/core';


declare var $;
declare var moment;
const now = new Date();

@Component({
  selector: 'app-permission',
  templateUrl: './lagerabruf_verwalten.component.html',
})
export class LagerabrufVerwaltungComponent implements OnInit {

  @ViewChild('haupttabelleGrid') haupttabelleGrid;
  @ViewChild('abrufDatePicker') abrufDatePicker;

  @HostListener('window:resize', ['$event'])
  onResize(event) {


    if (this.status_list.length > 0)
    {
    setTimeout(() => {
        $('.scroller').each(function(){
          $(this).slimScroll({
              height: ($('.ibox-dynamic-column-height').height() - 100) + "px",
              color: $(this).attr('data-color') || '#71808f',
              railOpacity: '0.9',
              size: '4px',
      });
      });
      }, 200);
    }

    this.haupttabelleGrid.api.sizeColumnsToFit();
  }

  dateSettings: MbscCalendarOptions = {
    lang: 'de',
    theme: 'mobiscroll',
    display: 'bubble'
     };

  invalid: [
    'w6', // Sundays disabled
    'w7'
  ]


  minDate: Date = new Date();
  maxDate: Date = new Date(2020, 12, 10);
  appointment;

  getRowNodeId;
  rowGroupPanelShow;
  haupttabelle_defaultColDef;
  haupttabelle_contextMenuItems;
  haupttabelle_columnTypes;
  abrufDateUnbestimmt = false;
  hauptTabs_berechtigung : any;
  hauptTabs_bearbeiten_berechtigung : any;
  columndefs_array : any;
  excelStyles;
  checkboxAbrufeAnsicht = false;
  haupttabelle_selectedRow  = null;
  haupttabelle_gridApi;
  abrufeContextMenuItems;
  haupttabelle_gridColumnApi;
  haupttabelle_rowClassRules: any;
  haupttabelle_countAngefordert = 0;
  haupttabelle_countAnstehend = 0;
  referenznummer_tabheader = "";
  haupttabelle_anzahl_auftraege = "-";
  abrufDatum : Date = now;
  haupttabelle_columnDefs = [];

  haupttabelle_rowData:any[];
  haupttabelle_rowSelection;
  selectedTab = 0;
  isBearbeitenModus = false;
  isRowSelectable;
  tabelle_localeText : any;
  selectedServices = [];
  lieferadressen : any;
  lieferadresse_beschreibung = "-";
  serviceList : any;
  servicePaketList : any;
  haendler_beschreibung = "-";
  selectedServicepakete = [];
  selectedStornierService = [];
  selectedStornierServicePaket = [];
  information_kaeufer = "-";
  information_verkaeufer = "-";
  information_termindatum = "-";
  information_eingang = "-";
  information_lieferziel = "-";
  information_fahrgestellnummer = "-";
  selectedFahrzeug = [];
  haendler_adressen : any;
  termin_zeiten : any;
  status_list : any;
  indexLieferadresse = null;
  indexHaendler = null;
  selectedTermindatum = '';
  selectedTerminzeit : "0000";
  inputKaeufer = "";
  inputVerkaeufer = "";
  ServiceAnlegenisClicked = false;
  PaketAnlegenisClicked = false;
  refresh_button_disable = false;
  rerender = false;


  constructor(private spinnerService : NgxLoadingSpinnerService , private translate : TranslateService,public globalService : GlobalService, private _script: ScriptLoaderService, private dataService : DataService, private alertService : AlertService) {
    this.haupttabelle_rowSelection = "multiple";
    this.rowGroupPanelShow = "always";

    registerLocaleData(localeDe, 'de');

    this.haupttabelle_defaultColDef = {
      resizable: true,
      editable: false,
     enableRowGroup: true,
      floatingFilter : false,
      suppressMenu: false

    };

    this.getRowNodeId = function(data) {
      return data.KEY;
    };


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





    this.abrufeContextMenuItems = (params) =>
    {
      return this.get_abrufeContextMenuItems(params);
    };




    this.haupttabelle_contextMenuItems = (params) =>
    {
      return [];
    };


    this.haupttabelle_columnTypes = {

      euDateColumn: {
            valueFormatter: euCellRenderer,
            filterParams:{

              // provide comparator function
              comparator: function (filterLocalDateAtMidnight, cellValue) {
                  var dateAsString = cellValue;
                  if (dateAsString == null) return 0;

                  console.log(dateAsString);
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


    this.haupttabelle_rowClassRules = {
      "angefordert-abruf": function(params)
      {
        try {
        if (params.data.ABRDAT == '31.12.9999' ) {
          return true;
        }
      } catch (e)
      {

      }
      },

      "anstehend-abruf": function(params)
      {
        try {
          if (params.data.ABRDAT != '31.12.9999' && params.node.data.ABRDAT != '')
          {return true; }
        } catch (e)
        {

        }
        }
    }

    this.isRowSelectable = (rowNode) => {
      try {

    if (rowNode.data.ABRDAT =='')
        return true;
      else
        return this.isBearbeitenModus;
    } catch (e)
    {
      return true;
    }

  }
}

openAbrufDatePicker()
{
  this.abrufDatePicker.instance.show();
}


get_abrufeContextMenuItems(params)
{

  var result: any;
  if (params.node)
  {
    if (!params.node.isSelected())
    {
    params.node.setSelected(true);
    }


   if (this.isBearbeitenModus)
     {
       result = this.abrufeLoeschen(params);
     }
  }

  return result;
}


abrufeLoeschen(params)
{
  // if (params.node.data.ABRDAT != "31.12.9999"){

  //  var result = [
  //   {
  //     name: "---",

  //     action: () =>
  //     {

  //       this.alertService.addToast_Warning(this.translate.instant('AUSGEWAEHLTE_ABFRUFE_LOESCHEN'), this.translate.instant('NUR_ABGERUFENE_FAHRZEUGE_KÖNNEN_GELÖSCHT_WERDEN!'));


  //     },
  //     icon: '<i class="empty-set"></i>',

  //   }
  // ];
  // return result;
  //  }
  return [
    {
      name: this.translate.instant("AUSGEWAEHLTE_ABFRUFE_LOESCHEN"),

      action: () =>
      {

        this.deleteAbrufe();


      },
      icon: '<i class="fa fa-times"></i>'
    }
  ];

}


  ngOnInit() {

    let PROGRAMM_Lagerabruf = 44;
    this.getProgsBerechtigungForUser(PROGRAMM_Lagerabruf)
  }

 ngAfterViewInit(): void {

  this.minDate.setHours(((this.calcWorkingDays(new Date(), 0) - new Date().getTime()) / 1000 / 3600));

  setTimeout(() => {

    this.abrufDatum = null;
    this.abrufDatum = this.abrufDatePicker.instance.getVal();

  }, 1000);


  setTimeout(()=> {
    this.set_HauptTabelle();
    }, 300);
  }

  set_HauptTabelle() {

    if (this.haupttabelleGrid.api !== undefined)
    {
    var filters = this.haupttabelleGrid.api.getFilterModel();
    var selectedRows =  this.haupttabelleGrid.api.getSelectedRows();
    }

    this.refresh_button_disable = true;

    let params = new HttpParams();
    if (this.isBearbeitenModus)
      params = params.append('anfConfirmActive', "1")
    this.dataService.call('LagerabrufView', 'getHauptTabelle', params).subscribe((data) => {

      this.refresh_button_disable = false;

      if (data != null)
      {
       this.haupttabelle_countAngefordert = data.count_angefordert;
       this.haupttabelle_countAnstehend =  data.count_anstehend;

        data = JSON.parse(data.tabelle);

        this.columndefs_array = [];

          var  lagerabruf_status_spalte = {headerName : "Lagerabruf", field : "ABRUF_STATUS", hide : true}

          data.columndef.push(lagerabruf_status_spalte);
          this.columndefs_array = [];

          console.log(data.columndef);
          for (let columndef of data.columndef)
          {


            if (columndef.field == 'LAATEXT')
            {
              columndef.valueFormatter = this.abrufDatumRenderer.bind(this);
            }


            if (columndef.field == 'FZDFGNR')
            {
              columndef.cellRenderer = cellRendererFahrgestellnummer;
              columndef.minWidth = 230;
            //  columndef.cellClass =  "cis_fahrgestellnummer";
              columndef.filterParams = {
                filterOptions: ['contains', 'notContains'],
                textCustomComparator: function (filter, value, filterText) {
                  var filterTextLowerCase = filterText.toLowerCase().replace(/\s\s+/g, ' ').replace(/,/g, ';').replace(/ /g, ";");

                  var valueLowerCase = value.toString().toLowerCase().trim();

                  switch (filter) {
                    case 'contains':

                      const filterValuesToInclude = filterTextLowerCase.split(";")

                      if (filterValuesToInclude.length <= 1)
                      {
                      return checkContains(valueLowerCase, filterTextLowerCase);
                      } else {
                        return filterValuesToInclude.includes(valueLowerCase);
                      }
                      case 'notContains':
                      const filterValuesToExclude = filterTextLowerCase.split(";")

                      if (filterValuesToExclude.length <= 1)
                      {
                      return checkContains(valueLowerCase, filterTextLowerCase);
                      } else {
                        return !filterValuesToExclude.includes(valueLowerCase);
                      }


                    case 'equals':
                      return valueLowerCase === valueLowerCase;
                    case 'notEqual':
                      return valueLowerCase != valueLowerCase;
                    case 'startsWith':
                      return valueLowerCase.indexOf(valueLowerCase) === 0;
                    case 'endsWith':
                      var index = valueLowerCase.lastIndexOf(valueLowerCase);
                      return index >= 0 && index === (valueLowerCase.length - valueLowerCase.length);
                    default:
                      // should never happen
                      console.warn('invalid filter type ' + filter);
                      return false;
                  }
                }
              }
            }

            if (columndef.field == 'LAATEXT')
            {
              columndef.type = "euDateColumn";
              columndef.filter = "agDateColumnFilter";
            }

            if (columndef.field.includes("HERST"))
            {
              columndef.maxWidth = 80;
            }

            if (columndef.field.includes("REFNR"))
            {
              columndef.maxWidth = 120;
            }


            if (columndef.field !== undefined && columndef.field != 'ABRUF_STATUS')
            {
            this.columndefs_array.push(columndef.field);
            }
         }

  console.log(data.rowdata);
       for (let row_data of data.rowdata)
       {
        if (row_data.ABRDAT == '31.12.9999')
        {
          row_data.ABRUF_STATUS = this.translate.instant("ANGEFORDERT");
        }
         else if (row_data.ABRDAT != '31.12.9999' && row_data.ABRDAT != '')
        {
          row_data.ABRUF_STATUS = this.translate.instant("ANSTEHEND");
        }  else {
          row_data.ABRUF_STATUS = "";
        }

        if (row_data.hasOwnProperty("LAATEXT"))
        {
          if (row_data.LAATEXT == null)
          {
            row_data.LAATEXT = '0001-01-01'
          }
        }

       }



       if (this.haupttabelle_columnDefs.length == 0)
       {
       this.haupttabelle_columnDefs = data.columndef;
       this.haupttabelleGrid.api.setColumnDefs(this.haupttabelle_columnDefs);
       }

       this.haupttabelleGrid.api.setRowData(data.rowdata);

       this.haupttabelleGrid.api.setFilterModel(filters);
       this.haupttabelleGrid.api.forEachNode((node: RowNode, index: number) => {
        // adapt with you own unique role-id rule
        const selectNode = selectedRows.some((row) => { return row.REFNR === node.data.REFNR; });

        if (selectNode) {
           node.setSelected(true, false);
        }
      });


        this.get_Status();

        setTimeout(() => {
          this.onresize(this.haupttabelleGrid.api, this.haupttabelleGrid.columnApi, this.haupttabelle_columnDefs);
        }, 200);

        this.haupttabelle_anzahl_auftraege =   this.haupttabelleGrid.api.getDisplayedRowCount();

      }
    });
  }


getAnzahlFiltered()
{


  if (this.haupttabelle_anzahl_auftraege == "-")
  {
    return null;
  }

  if (this.haupttabelleGrid.api !== undefined)
  {

    let anzahl_filtered = this.haupttabelleGrid.api.getModel().rootNode.childrenAfterFilter.length


    if (anzahl_filtered == this.haupttabelle_anzahl_auftraege)
    {
      return null;
    }
   return  this.haupttabelleGrid.api.getModel().rootNode.childrenAfterFilter.length;
  }
  return null;
}


  checkCountLagerabruf(){
    var rows = this.haupttabelleGrid.api.rowModel.rowsToDisplay;
    this.haupttabelle_countAnstehend = 0;
    this.haupttabelle_countAngefordert = 0;
    rows.forEach((tmpRow) => {
      var tmpAbrdat = tmpRow.data.ABRDAT;
      if(tmpAbrdat != '')
      {
        if (tmpAbrdat != '31.12.9999')
          this.haupttabelle_countAnstehend++;
        else
          this.haupttabelle_countAngefordert++;
      }
    });
  }



 calcWorkingDays(fromDate, days) {
  var count = 0;
  while (count < days) {
      fromDate.setDate(fromDate.getDate() + 1);
      if (fromDate.getDay() != 0 && fromDate.getDay() != 6) // Skip weekends
          count++;
  }
  return fromDate;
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


  onExcelExport(only_selected) {

    var timeDate = formatDate(new Date(), 'yyyy.MM.dd_hh.mm.ss', 'de');

    var column_names = "['ABRUF_STATUS',";
    for (let i = 0; i < this.columndefs_array.length ; i++) {
      column_names += "'" + this.columndefs_array[i] + "'";

      if (i != this.columndefs_array.length -1)
      {
        column_names += ", ";

      }
     }

     column_names += "]";

    var params = {
    columnKeys: eval(column_names),
 //  columnKeys: ['ABRUF_STATUS', 'FZDFGNR', 'FZDFIRMA', 'FZDREFNR', 'FZDHERST', 'FZGTYPBE', 'FZGFARBZ', 'PLALAGTY'],
    fileName: "YMS_" + this.translate.instant("LAGERABRUF") + "_" + timeDate + ".xlsx",
    sheetName: this.translate.instant("LAGERABRUF"),
    onlySelected: only_selected
    }

    this.haupttabelleGrid.api.exportDataAsExcel(params);
  }





  autoSizeAll(gridColumnApi) {
    var allColumnIds = [];
    gridColumnApi.getAllColumns().forEach(function(column) {
      allColumnIds.push(column.colId);
    });
    gridColumnApi.autoSizeColumns(allColumnIds);
  }

  updateHaupttabelle() {
    let params = new HttpParams();
    params = params.append("fzgs",  JSON.stringify(this.selectedFahrzeug));
    this.dataService.call('LagerabrufView', 'getHauptTabelle', params).subscribe((data) => {
      if (data != null)
      {
        this.haupttabelle_countAngefordert = data.count_angefordert;
        this.haupttabelle_countAnstehend =  data.count_anstehend;

        data = JSON.parse(data.tabelle);

        for (let columndef of data.rowdata)
        {
         if (columndef.ABRDAT == '31.12.9999')
         {
           columndef.ABRUF_STATUS = "angefordert"
         }
          else if (columndef.ABRDAT != '31.12.9999' && columndef.ABRDAT != '')
         {
           columndef.ABRUF_STATUS = "anstehend";
         }  else {
           columndef.ABRUF_STATUS = "";
         }
        }

        this.haupttabelleGrid.api.updateRowData({
          update: data.rowdata
        });

      }
      this.haupttabelle_anzahl_auftraege =   this.haupttabelleGrid.api.getDisplayedRowCount();
      this.get_Status();
      //this.get_TabInfo();
    });
  }

  onFilterTextBoxChanged()
  {
    var tmpObject = <HTMLInputElement> document.getElementById("filter-text-box");
    this.haupttabelleGrid.api.setQuickFilter(tmpObject.value);
  }

  getProgsBerechtigungForUser(prg_id_nr) {
    let params = new HttpParams();
    params = params.append("prg", prg_id_nr)
    this.dataService.call('BerechtigungGlobalView', 'berechtigung_get_value', params).subscribe((data) => {

      if (data != null)
      {
        this.hauptTabs_berechtigung = data[4];
        this.hauptTabs_bearbeiten_berechtigung = data[21];

      //  console.log("Berechtigung" + this.hauptTabs_bearbeiten_berechtigung);

    //  this.selectedTab = parseInt(this.hauptTabs_berechtigung.indexOf("1"));


      this.selectedTab = 0;


        setTimeout(() => {
          $('[href="#tab-0"]').tab('show');
        }, 10);
      }
    })
  }

  tabClicked(tabid) {

    this.selectedTab = tabid;

        if (tabid == 1)
        {
          this.get_Lieferadresse();

          setTimeout(()=> {
            $("#idLieferadresseSelect").select2({
           placeholder: this.translate.instant("LIEFERADRESSE_AENDERN"),
              allowClear: true
            });

            $(document).ready(() => {
              $("#idLieferadresseSelect").off("select2:select").on("select2:select", () =>  {
                this.indexLieferadresse = $("#idLieferadresseSelect").val();
              });
            })
          }, 400);
        }
  }


  selectedLieferadresse(index)
  {
    if (index == "")
    {
      this.lieferadresse_beschreibung = "-";
      this.indexLieferadresse  = null;
      return;
    }

    this.indexLieferadresse = index;

    if (index > 0)
    {
      if (this.lieferadressen[index][3].trim() == '')
      {
        this.lieferadresse_beschreibung = this.lieferadressen[index][5] + "-" + this.lieferadressen[index][6] + " " + this.lieferadressen[index][7] ;

      }
      else
      {
        this.lieferadresse_beschreibung = this.lieferadressen[index][3] + ",  " + this.lieferadressen[index][5] + "-" + this.lieferadressen[index][6] + " " + this.lieferadressen[index][7] ;
      }
    }
  }


  get_Lieferadresse() {
    this.lieferadresse_beschreibung = "-";
    this.indexLieferadresse = null;
    if (this.haupttabelle_selectedRow == null)
    {
      return;
    }
    let params = new HttpParams();
    params = params.append('FZDMANDA', this.haupttabelle_selectedRow.MANDA);
    params = params.append('FZDFIRMA', this.haupttabelle_selectedRow.FIRMA);
    params = params.append('FZDREFNR', this.haupttabelle_selectedRow.REFNR);
    this.dataService.call('LagerabrufView', 'getAdresse_ADRADRNR_ADRNAME1_ADRORT', params).subscribe((data) => {
      if (data != null)
      {
        this.lieferadressen = data.table;
      }
    })
   }

  haupttabelle_onSelectionChanged() {
  var selectedRows =  this.haupttabelleGrid.api.getSelectedRows();

  if (selectedRows.length == 0)
  {
    this.haupttabelle_selectedRow = null;
  }

    this.selectedFahrzeug = [];
    selectedRows.forEach(selectedRow => {
      this.referenznummer_tabheader = selectedRow.REFNR;
      if (selectedRow.ABRDAT == '' || this.isBearbeitenModus)
      {
        var obj = {
          //FZDMANDA: selectedRow.FZDMANDA,
          FZDFIRMA: selectedRow.FZDFIRMA,
          FZDREFNR: selectedRow.FZDREFNR,
          FZDHERST: selectedRow.FZDHERST,
          FZGTYP:   selectedRow.FZGTYP,
          FZGTYPGR: selectedRow.FZGTYPGR,
          FZGTYPKL: selectedRow.FZGTYPKL,
          FZGNEUKZ: selectedRow.FZGNEUKZ,
          FZGFZKEN: selectedRow.FZGFZKEN,
          FZGWERK:  selectedRow.FZGWERK,
          FZRREKDN: selectedRow.FZRREKDN,
          FZDABSLA: selectedRow.FZDABSLA,
          FZDABSPL: selectedRow.FZDABSPL,
          FZDABSOR: selectedRow.FZDABSOR,
          FZDFGNR:  selectedRow.FZDFGNR,
          MANDA:    selectedRow.MANDA,
          FIRMA:    selectedRow.FIRMA,
          REFNR:    selectedRow.REFNR,
          KNDNR:    selectedRow.KNDNR,
          ABRDAT:   selectedRow.ABRDAT,
          HERST:    selectedRow.HERST,
          FGNR:     selectedRow.FGNR,
          ABSKD:    selectedRow.ABSKD,
          ABSLA:    selectedRow.ABSLA,
          ABSPL:    selectedRow.ABSPL,
          ABSOR:    selectedRow.ABSOR
        };
        this.selectedFahrzeug.push(obj);
        this.haupttabelle_selectedRow = selectedRow;



      }
    })
  //   this.get_Status();
     this.tabClicked(this.selectedTab);
  }

  refreshHaupttabelle()
  {

    this.haupttabelle_selectedRow = null;
    this.information_kaeufer = "-";
    this.information_verkaeufer = "-";
    this.information_termindatum = "-";
    this.information_eingang = "-";
    this.information_lieferziel = "-";
    this.information_fahrgestellnummer = "-";
   // this.status_list = [];
   // this.haupttabelleGrid.api.deselectAll();
    this.set_HauptTabelle();
  }

  get_Status()
  {
    let params = new HttpParams();
    this.dataService.call('LagerabrufView', 'getStatus_List_Programm', params).subscribe((data) => {
      if (data != null)
      {
        this.status_list = data;

      if (this.status_list.length > 0)
      {
      setTimeout(() => {
          $('.scroller').each(function(){
            $(this).slimScroll({
                height: ($('.ibox-dynamic-column-height').height() - 100) + "px",
                color: $(this).attr('data-color') || '#71808f',
                railOpacity: '0.9',
                size: '4px',
        });
        });
        }, 200);
      }
      }
    })
  }

  speichereLieferadresse() {
    if (this.indexLieferadresse == null && this.indexLieferadresse == '')
    {
      this.indexLieferadresse = null;
      return;
    }


    this.spinnerService.show();

    let params = new HttpParams();
    params = params.append('adrname1', this.lieferadressen[this.indexLieferadresse][1]);
    params = params.append('adrname2',  this.lieferadressen[this.indexLieferadresse][2]);
    params = params.append('adrname3',  this.lieferadressen[this.indexLieferadresse][3]);
    params = params.append('adrstrasse', this.lieferadressen[this.indexLieferadresse][4]);
    params = params.append('adrland', this.lieferadressen[this.indexLieferadresse][5]);
    params = params.append('adrplz', this.lieferadressen[this.indexLieferadresse][6]);
    params = params.append('adrort', this.lieferadressen[this.indexLieferadresse][7]);
    params = params.append("fzgs", JSON.stringify(this.selectedFahrzeug))
    this.dataService.call('LagerabrufView', 'speichern_TAB_ADRESSE', params).subscribe((data) => {

      this.spinnerService.hide();

      if (data != null)
      {
        //  this.getHauptTabelle();
        this.alertService.addToast_Success(this.translate.instant('LIEFERADRESSE_ÄNDERN'), this.translate.instant('DIE_LIEFERADRESSE_WURDE_ERFOLGREICH_GEÄNDERT!'));

        this.updateHaupttabelle();
      }
    });
  }

  speichereHaendler() {
    if (this.haendler_adressen == null && this.haendler_adressen == '')
    {
      this.haendler_adressen = null;
      return;
    }
    let params = new HttpParams();
    params = params.append('adrname1', this.haendler_adressen[this.indexHaendler][1]);
    params = params.append('adrname2',  this.haendler_adressen[this.indexHaendler][2]);
    params = params.append('adrname3',  this.haendler_adressen[this.indexHaendler][3]);
    params = params.append('adrstrasse', this.haendler_adressen[this.indexHaendler][4]);
    params = params.append('adrland', this.haendler_adressen[this.indexHaendler][5]);
    params = params.append('adrplz', this.haendler_adressen[this.indexHaendler][6]);
    params = params.append('adrort', this.haendler_adressen[this.indexHaendler][7]);
    params = params.append("fzgs", JSON.stringify(this.selectedFahrzeug))
    this.dataService.call('LagerabrufView', 'speichern_TAB_HAENDER_NUMMER', params).subscribe((data) => {
      if (data != null)
      {
        this.alertService.addToast_Success(this.translate.instant('HÄNDLERÄNDERUNG'), this.translate.instant('DIE_HÄNDLERADRESSE_WURDE_ERFOLGREICH_GEÄNDERT!'));
        this.updateHaupttabelle();
      }
    })
  }
/*
  onresize(gridApi, gridColumnApi, columnsDef) {
    if (columnsDef.length <= 12 && columnsDef.length > 0) {
      setTimeout(() => {
          gridApi.sizeColumnsToFit();
      }, 3);
    } else {
      this.autoSizeAll(gridColumnApi);
    }
  }
*/

onresize(gridApi, gridColumnApi, columnsDef) {
  if (columnsDef.length > 0) {
    setTimeout(() => {
      gridApi.sizeColumnsToFit();
    }, 12);
}}

  deleteAbrufe()
  {
   // if (confirm("Wollen Sie " + (this.selectedFahrzeug.length) + " Lagerabrufe wirklich löschen?"))
   // {
      let params = new HttpParams();
      params = params.append("fzgs", JSON.stringify(this.selectedFahrzeug))
      this.dataService.call('LagerabrufView', 'delete_ausgewaelteSaetzenLoeschen', params).subscribe((data) => {
        if (data != null)
        {
          this.alertService.addToast_Success(this.translate.instant('LAGERABRUFE_LÖSCHEN'),this.translate.instant("DIE_AUSGEWÄHLTEN_LAGERABRUFE_WURDEN_GELÖSCHT!"));
        }
        setTimeout(() => {
          this.haupttabelleGrid.api.sizeColumnsToFit();
        }, 100);
        this.refreshHaupttabelle();
      });
   // }
  }

  anfordernAbrufe()
  {
    this.spinnerService.show();
    var inputValDate = "";

    if (this.abrufDatum != null)
    {

      if (this.abrufDatum instanceof Date)
      {
        inputValDate = moment(this.abrufDatum).format('DD.MM.YYYY');
      } else {
        inputValDate = this.abrufDatum;

        if (inputValDate == '')
        {
          return;
        }

      }

    } else
    {
      inputValDate = "31.12.2039";
    }

    let params = new HttpParams();
    params = params.append("fzgs", JSON.stringify(this.selectedFahrzeug));
    params = params.append("abrufDatum", inputValDate);
    this.dataService.call('LagerabrufView', 'speichern_abruf_anfordern', params).subscribe((data) => {

      this.spinnerService.hide();
      if (data != null)
      {
        if (inputValDate == "31.12.2039")
        {
          inputValDate = this.translate.instant("UNBESTIMMT");
        }

        this.alertService.addToast_Success(this.translate.instant("LAGERABRUFE_ANGEFORDERT"),this.translate.instant("DIE_AUSGEWÄHLTEN_LAGERABRUFE_WURDEN_ANGEFORDERT_FÜR_DAS_DATUM '") + inputValDate + "'");
      }
      setTimeout(() => {
        this.haupttabelleGrid.api.sizeColumnsToFit();
      }, 100);
      this.refreshHaupttabelle();
    });
  }

  resetBearbeitenAbrufe()
  {
    this.selectedFahrzeug= [];
    this.haupttabelle_selectedRow=[]
   // this.isBearbeitenModus = false;
    this.refreshHaupttabelle();
  }

  toggleAbrufeAnsicht()
  {
    if (this.checkboxAbrufeAnsicht)
    {
      this.isBearbeitenModus = true;
    } else
    {
      this.isBearbeitenModus = false;
    }
    this.selectedFahrzeug= [];
    this.haupttabelle_selectedRow=[];
    this.refreshHaupttabelle();
  }


   abrufDatumRenderer(params) {

    if ( params.value == null )
    {
      return "-";
    }

    if (params.value == '0001-01-01'  )
    {
      return "-";
    }

    if (params.value == '9999-12-31' || params.value == '2039-12-31')
    {
      return this.translate.instant("UNBESTIMMT");
    }

    if (params.value == '')
    {
      if (params.data.LAAABRDA ==  '9999-12-31' || params.data.LAAABRDA == '2039-12-31')
      {
        return this.translate.instant("UNBESTIMMT");
      } else {
         return moment(params.data.LAAABRDA).format('DD.MM.YYYY');
      }
    }


    console.log(moment(params.value).format('DD.MM.YYYY'));

    return moment(params.value).format('DD.MM.YYYY');
  }



  activateAbrufe()
  {
    let params = new HttpParams();
    this.spinnerService.show();
    params = params.append("fzgs", JSON.stringify(this.selectedFahrzeug));
    this.dataService.call('LagerabrufView', 'speichern_confirm_liste_bestaetigen', params).subscribe((data) => {

    this.spinnerService.hide();
      if (data != null)
      {
      //  this.alertService.addToast_Success("LAGERABRUFE BESTÄTIGEN","DIE AUSGEWÄHLTEN LAGERABRUFE WURDEN BESTÄTIGT");
        this.alertService.addToast_Success(this.translate.instant("LAGERABRUFE_BESTÄTIGEN"),this.translate.instant("DIE_AUSGEWÄHLTEN_LAGERABRUFE_WURDEN_BESTÄTIGT") + this.selectedTermindatum + "'");

      }
      setTimeout(() => {
        this.haupttabelleGrid.api.sizeColumnsToFit();
      }, 100);
      this.refreshHaupttabelle();
    });
  }

unbestimmtChanged(e)
{
  if (e.target.checked)
  {
    this.abrufDatum = null;
   this.abrufDateUnbestimmt = true;
  } else {
    this.abrufDatum = new Date();
    this.abrufDateUnbestimmt = false;
  }
}


}

function lovalDateFormatter(params) {
  if (params.value == '01.01.0001')
  {
  return '-';
  }
}

function checkContains(target, lookingFor) {
  return target && target.indexOf(lookingFor) >= 0;
 }




function  cellRendererFahrgestellnummer(params)
{

if (params.data === undefined)
{
  return params.value;
}

  var image_dot = './assets/img/grey_dot.png';

  if (params.data.ABRDAT == '31.12.9999')
  {
    image_dot = './assets/img/orange_dot.png';
  } else if (params.data.ABRDAT != '31.12.9999' && params.node.data.ABRDAT != '')
  {
    image_dot = './assets/img/green_dot.png';
  }

 return '<img class="lagerabruf-cell-image-dot" src="' + image_dot + '" />  ' + params.value;
};


function  euCellRenderer(params) {

console.log(params.value);

  if (params.value == '0001-01-01'  )
  {
    return "-";
  }else  if ( params.value == null )
  {
    return "--";
  }

  console.log(moment(params.value).format('DD.MM.YYYY'));

  return moment(params.value).format('DD.MM.YYYY');
}



function euDateFormatter(params)
{
  return   params.value.substring(8,10) + "." + params.value.substring(5,7) + "."  +  params.value.substring(0,4);
}


