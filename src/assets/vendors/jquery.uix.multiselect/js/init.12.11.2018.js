vsb.init_jquery_uix_multiselect= function(modul_index2) { 


                //navigator.userLanguage = 'fr';

/*                 if ($.fn.themeswitcher) {
                    $('#switcher')
                        .css('padding-bottom', '8px')
                        .before('<h4>Use the themeroller to dynamically change look and feel</h4>')
                        .themeswitcher({imgpath: "images/"});
                } */


                var defaultOptions = {
                    //availableListPosition: 'bottom',
                    moveEffect: 'blind',
                    moveEffectOptions: {direction:'vertical'},
                    moveEffectSpeed: 'fast'
                };


                var widgets ={};


                widgets['simple'+modul_index2] =$.extend($.extend({}, defaultOptions), {
                    sortMethod: null,
                    sortable: true
                });

                // var widgets = {
                //     'simple': $.extend($.extend({}, defaultOptions), {
                //         sortMethod: null,
                //         sortable: true
                //     })
                // };
                
        

                $.each(widgets, function(k, i) {
      

                    alert(k);
                    alert(i);
  
                    $('#multiselect_'+k).multiselect(i).on('multiselectChange', function(evt, ui) {
                    	
                     
                        var values = $.map(ui.optionElements, function(opt) { return $(opt).attr('value'); }).join(', ');
                        $('#debug_'+k).prepend( $('<div></div>').text('Multiselect change event! ' + (ui.optionElements.length == $('#multiselect_'+k)
                        .find('option').length ? 'all ' : '') + (ui.optionElements.length + ' value' + (ui.optionElements.length > 1 ? 's were' : ' was')) 
                        + ' ' + (ui.selected ? 'selected' : 'deselected') + ' (' + values + ')') );
                    }).on('multiselectSearch', function(evt, ui) {
                        $('#debug_'+k).prepend( $('<div></div>').text('Multiselect beforesearch event! searching for "' + ui.term + '"') );
                    }).closest('form').submit(function(evt) {
                        evt.preventDefault(); evt.stopPropagation();

                        $('#debug_'+k).prepend( $('<div></div>').text("Submit query = " + $(this).serialize() ) );

                        return false;
                    });


                    $('#btnSearch_'+k).click(function() {
                        $('#multiselect_'+k).multiselect('search', $('#txtSearch_'+k).val());
                    });

                });

   // $('.multiselect').multiselect('locale', $(this).val() );

   $('.multiselect').multiselect('locale', "de" );
   
   
   
	
   
   

/*                 $('#selectLocale').change(function() {
                    $('.multiselect').multiselect('locale', $(this).val() );
                }); */

                // build locale options
/*                 for (var locale in $.uix.multiselect.i18n) {
                    $('#selectLocale').append($('<option></option>').attr('value', locale).text(locale.length == 0 ? '(default)' : locale));
                }
                
                alert($('#multiselect').multiselect('locale'))
                $('#selectLocale').val($('#multiselect').multiselect('locale')); */

            };
            
            

            

            

            