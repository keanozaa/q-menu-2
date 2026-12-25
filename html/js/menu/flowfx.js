(function ()
{
	var HOVER_GAP = 45;
	var lastHover = 0;

	var SOUND_SEL = [
		".ugc_content workshopicon",
		".ugc_content controls control",
		".ugc_content pagination a",
		".ugc_settings_button",
		".ugc_settings a",
		".ugc_settings label",
		".modaldialog a",
		".modaldialog .button",
		".modaldialog label",
		".server_gamemodes .gamemode",
		".serverlist .server",
		".add_fav_server button",
		".add_fav_server input",
		"a.bglink",
		".server_browser .options label",
		".server_browser .options input[type=checkbox]",
		".server_browser .options input[type=radio]",
		".serverinfo button",
		".serverinfo .closebtn",
		".serverinfo label",
		".serverinfo input[type=checkbox]",
		".maplist UL.category LI.mapicon",
		".gamesettings .dropdown .label",
		".gamesettings .dropdown .contents div",
		".gamesettings bottom button"
	].join( "," );

	var RIPPLE_SEL = [
		".options a",
		".maplist .controls LI.category",
		".maplist UL.category LI.mapicon",
		".gamesettings .dropdown .label",
		".gamesettings .dropdown .contents div",
		".gamesettings bottom button",
		".ugc_content controls control",
		".ugc_content pagination a",
		".ugc_settings_button",
		".ugc_settings a",
		".modaldialog a",
		".modaldialog .button",
		".server_gamemodes .gamemode",
		".add_fav_server button",
		"a.bglink",
		".serverinfo button",
		".serverinfo .closebtn"
	].join( "," );

	function play( name )
	{
		if ( window.lua && lua.PlaySound ) lua.PlaySound( name );
	}

	function closest( el, sel )
	{
		return el && el.closest ? el.closest( sel ) : null;
	}

	document.addEventListener( "mouseover", function ( e )
	{
		var el = closest( e.target, SOUND_SEL );
		if ( !el ) return;
		if ( e.relatedTarget && el.contains( e.relatedTarget ) ) return;
		var now = Date.now();
		if ( now - lastHover < HOVER_GAP ) return;
		lastHover = now;
		play( "garrysmod/ui_hover.wav" );
	} );

	document.addEventListener( "click", function ( e )
	{
		var el = closest( e.target, SOUND_SEL );
		if ( el ) play( "garrysmod/ui_click.wav" );

		var target = closest( e.target, RIPPLE_SEL );
		if ( !target ) return;

		var rect = target.getBoundingClientRect();
		var x = e.clientX ? e.clientX - rect.left : rect.width / 2;
		var y = e.clientY ? e.clientY - rect.top : rect.height / 2;
		var size = Math.max( rect.width, rect.height ) * 1.7;
		if ( size < 24 ) size = 24;

		var dot = document.createElement( "span" );
		dot.className = "fx-ripple";
		dot.style.left = x + "px";
		dot.style.top = y + "px";
		dot.style.width = size + "px";
		dot.style.height = size + "px";
		target.appendChild( dot );

		setTimeout( function ()
		{
			if ( dot.parentNode ) dot.parentNode.removeChild( dot );
		}, 500 );
	} );

	function syncTab()
	{
		if ( !document.body ) return;
		var isTab = !!( document.querySelector( ".page .options" ) || document.querySelector( "[ng-controller=\"ControllerNewGame\"]" ) );
		if ( document.body.classList.contains( "tab-page" ) !== isTab )
		{
			document.body.classList.toggle( "tab-page", isTab );
		}
	}

	window.addEventListener( "hashchange", function ()
	{
		syncTab();
		setTimeout( syncTab, 60 );
		setTimeout( syncTab, 260 );
	} );

	function observe()
	{
		syncTab();

		if ( !window.MutationObserver || !document.body ) return;
		var pending = false;
		var mo = new MutationObserver( function ()
		{
			if ( pending ) return;
			pending = true;
			setTimeout( function ()
			{
				pending = false;
				syncTab();
			}, 0 );
		} );
		mo.observe( document.body, { childList: true, subtree: true } );
	}

	if ( document.readyState === "loading" )
	{
		document.addEventListener( "DOMContentLoaded", observe );
	}
	else
	{
		observe();
	}
})();
