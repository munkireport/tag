$(document).on('appReady', function(e, lang) {

	var currentTags = {}
		tagsRetrieved = false;

	// Prefer under Comments (same Summary column). Fallbacks for older layouts.
	var $comment = $('#comment-widget');
	var $anchor = $comment.length ? null : $('.machine-tags-mount');
	if (!$comment.length && !$anchor.length) {
		$anchor = $('.machine-refresh-desc');
	}
	if (!$comment.length && !$anchor.length) {
		$anchor = $('.machine-machine_desc').last();
	}
	if (!$comment.length && !$anchor.length) {
		return;
	}

	var labelText = i18n.t('tag.widget_title');
	var placeholderText = i18n.t('tag.placeholder');
	var helpText = i18n.t('tag.help');
	if (labelText === 'tag.widget_title') {
		labelText = 'Tags';
	}
	if (placeholderText === 'tag.placeholder') {
		placeholderText = 'Add a tag…';
	}
	if (helpText === 'tag.help') {
		helpText = 'Type a tag name and press Enter; click × to remove.';
	}

	// Same Summary title strip as Comments / Hardware (set classes here — may run after
	// client_detail.js's one-shot $('#summary h4').addClass(...)).
	var $wrap = $('<div>').addClass('machine-tags-wrap');
	var $title = $('<h4>')
		.addClass('alert alert-info')
		.attr('data-toggle', 'tooltip')
		.attr('data-placement', 'top')
		.attr('title', helpText)
		.append($('<i>').addClass('fa fa-tags').attr('aria-hidden', 'true'))
		.append(document.createTextNode(' '))
		.append($('<span>').text(labelText));
	var $select = $('<select>')
		.addClass('tags')
		.attr('data-role', 'tagsinput')
		.attr('multiple', 'multiple')
		.attr('placeholder', placeholderText);

	$wrap.append($title)
		.append($('<div>').addClass('machine-tags-field').append($select));

	if ($comment.length) {
		$comment.append($wrap);
	} else {
		$anchor.after($wrap);
	}

	$title.tooltip({
		placement: 'top',
		container: 'body'
	});

	// instantiate the bloodhound suggestion engine
	var hotDog = new Bloodhound({
		datumTokenizer: Bloodhound.tokenizers.whitespace,
		queryTokenizer: Bloodhound.tokenizers.whitespace,
		prefetch: {
			url: appUrl + '/module/tag/all_tags',
			cache: false
		}
	});

	// initialize the bloodhound suggestion engine
	hotDog.initialize();

	// Activate tags input
	$select.tagsinput({
		typeaheadjs: {
		  source: hotDog.ttAdapter()
		}
	});

	var $tagsInput = $wrap.find('.bootstrap-tagsinput');
	var $ttInput = $wrap.find('input.tt-input');

	// Keep placeholder visible on the live typeahead input (tagsinput copies it once at build).
	$ttInput.attr('placeholder', placeholderText);

	// Clicking the well focuses the input (empty state affordance).
	$tagsInput.on('click', function(e) {
		if (!$(e.target).closest('.tag, [data-role="remove"]').length) {
			$ttInput.trigger('focus');
		}
	});

	// Fix bug in tagsinput/typeahead that shows the last tag on blur
	$ttInput.on('blur', function(){$(this).val('')})

	// Get current tags
	$.getJSON( appUrl + '/module/tag/retrieve/' + serialNumber, function( data ) {
		$.each(data, function(index, item){
			$select.tagsinput("add", item.tag)
			// Store tag id
			currentTags[item.tag] = item.id;
		});
		// Signal tags retrieved
		tagsRetrieved = true;
	});

	// Now add event handlers
	$select
		.on('itemAdded', function(event) {
			// Check if tags are retrieved
			if(!tagsRetrieved){
				return;
			}

			// Save tag
			formData = {serial_number: serialNumber, tag: event.item};
			var jqxhr = $.post( appUrl + "/module/tag/save", formData);

			jqxhr.done(function(data){
				if(data.error){
					alert(data.error)
				}
				else {
					// Store id in currentTags
					currentTags[data.tag] = data.id;
				}

			})
		}).on('itemRemoved', function(event) {
			var id = currentTags[event.item]
			var jqxhr = $.post( appUrl + "/module/tag/delete/"+serialNumber+"/"+id);

			jqxhr.done(function(data){
				if(data.error){
					alert(data.error)
				}
				else {
					// remove tag from currentTags
					delete currentTags[event.item];
				}
			})
		});
});
