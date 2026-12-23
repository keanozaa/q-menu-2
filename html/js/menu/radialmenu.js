(function ()
{
	function play( name )
	{
		if ( window.lua && lua.PlaySound ) lua.PlaySound( name );
	}

	document.addEventListener( "mouseover", function ( e )
	{
		var btn = e.target.closest && e.target.closest( ".radial-btn" );
		if ( !btn || btn.contains( e.relatedTarget ) ) return;
		play( "garrysmod/ui_hover.wav" );
	} );

	document.addEventListener( "click", function ( e )
	{
		var toggle = e.target.closest && e.target.closest( ".credit-toggle" );
		if ( toggle )
		{
			e.preventDefault();
			play( "garrysmod/ui_click.wav" );
			var wrap = document.getElementById( "creditWrap" );
			if ( wrap ) wrap.classList.toggle( "open" );
			return;
		}

		var link = e.target.closest && e.target.closest( ".credit-link" );
		if ( link )
		{
			e.preventDefault();
			play( "garrysmod/ui_click.wav" );
			var url = link.getAttribute( "href" );
			if ( window.lua ) lua.Run( "gui.OpenURL( %s )", url );
			else window.open( url );
			return;
		}

		var wrap2 = document.getElementById( "creditWrap" );
		if ( wrap2 && wrap2.classList.contains( "open" ) ) wrap2.classList.remove( "open" );

		var btn = e.target.closest && e.target.closest( ".radial-btn" );
		if ( !btn ) return;

		play( "garrysmod/ui_click.wav" );

		if ( btn.classList.contains( "radial-quit" ) )
		{
			e.preventDefault();
			if ( window.lua ) lua.Run( "RunGameUICommand( 'QuitNoConfirm' )" );
			return;
		}

		if ( btn.getAttribute( "href" ) === "" ) e.preventDefault();
	} );
})();
