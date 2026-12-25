(function ()
{
	var RADIUS_MIN = 90;
	var RADIUS_MAX = 190;
	var RADIUS_RATIO = 0.16;
	var INNER_RATIO = 0.42;
	var SLOT_STEP = 45;
	var SLOT_START = -90;
	var DRIFT_MIN = 6;
	var DRIFT_MAX = 14;

	var last = 0;
	var mix = 0;
	var wrap = null;
	var btns = [];
	var rot = 0;
	var vel = 0;
	var lastTick = 0;

	window.addEventListener( "wheel", function ( e )
	{
		if ( !wrap ) return;
		var dy = e.deltaY || e.deltaX;
		if ( !dy ) return;
		e.preventDefault();
		var dir = dy > 0 ? 1 : -1;
		vel += dir * 190;
		if ( vel > 1500 ) vel = 1500;
		if ( vel < -1500 ) vel = -1500;
		var now = Date.now();
		if ( now - lastTick > 50 )
		{
			lastTick = now;
			if ( window.lua && lua.PlaySound ) lua.PlaySound( "garrysmod/ui_click.wav" );
		}
	}, { passive: false } );

	document.addEventListener( "click", function ( e )
	{
		var el = e.target.closest && e.target.closest( "[data-cmd]" );
		if ( el && window.lua ) lua.Run( "RunConsoleCommand( %s )", el.getAttribute( "data-cmd" ) );
	} );

	function rnd( a, b ) { return a + Math.random() * ( b - a ); }

	function attach( el )
	{
		el._drift = {
			ax: rnd( DRIFT_MIN, DRIFT_MAX ),
			ay: rnd( DRIFT_MIN, DRIFT_MAX ),
			wx: rnd( 0.35, 0.8 ),
			wy: rnd( 0.35, 0.8 ),
			px: rnd( 0, Math.PI * 2 ),
			py: rnd( 0, Math.PI * 2 ),
			t: 0,
			hover: false,
			slot: parseInt( el.getAttribute( "data-slot" ), 10 ),
			inner: el.hasAttribute( "data-inner" ) ? parseFloat( el.getAttribute( "data-inner" ) ) : null
		};
		el.addEventListener( "mouseenter", function () { el._drift.hover = true; } );
		el.addEventListener( "mouseleave", function () { el._drift.hover = false; } );
	}

	function frame( now )
	{
		requestAnimationFrame( frame );

		var current = document.getElementById( "radialMenu" );
		if ( current !== wrap )
		{
			wrap = current;
			btns = [];
			if ( wrap )
			{
				var list = wrap.querySelectorAll( ".radial-btn" );
				for ( var i = 0; i < list.length; i++ )
				{
					btns.push( list[i] );
					attach( list[i] );
				}
			}
		}

		if ( !wrap || !btns.length ) { last = now; return; }

		if ( !last ) last = now;
		var dt = Math.min( 0.1, ( now - last ) / 1000 );
		last = now;

		if ( Math.abs( vel ) > 0.5 )
		{
			rot += vel * dt;
			vel *= Math.exp( -dt * 3.6 );
			if ( Math.abs( vel ) < 3 ) vel = 0;
		}
		else
		{
			vel = 0;
			var snap = Math.round( rot / SLOT_STEP ) * SLOT_STEP;
			rot += ( snap - rot ) * Math.min( 1, dt * 7 );
			if ( Math.abs( snap - rot ) < 0.01 ) rot = snap;
		}

		var vw = window.innerWidth;
		var vh = window.innerHeight;
		var cx = vw / 2;
		var cy = vh / 2;
		var R = Math.max( RADIUS_MIN, Math.min( RADIUS_MAX, Math.min( vw, vh ) * RADIUS_RATIO ) );

		var ingame = document.body.classList && document.body.classList.contains( "ingame" );
		mix += ( ( ingame ? 1 : 0 ) - mix ) * Math.min( 1, dt * 5 );
		if ( mix < 0.001 ) mix = 0;
		if ( mix > 0.999 ) mix = 1;

		var vis = [];
		for ( var i = 0; i < btns.length; i++ )
		{
			var el = btns[i];
			if ( el.classList.contains( "ng-hide" ) ) continue;
			if ( getComputedStyle( el ).display === "none" ) continue;
			var dd = el._drift;
			if ( dd.inner === null && isNaN( dd.slot ) ) continue;
			vis.push( el );
		}

		var colCount = vis.length;
		var maxH = 0;
		for ( var k = 0; k < vis.length; k++ )
		{
			var h = vis[k].offsetHeight;
			if ( h > maxH ) maxH = h;
		}
		var colStep = colCount ? Math.min( maxH + 2, ( vh - 40 ) / colCount ) : 50;
		var colTop = vh / 2 - ( colStep * colCount ) / 2 + colStep / 2;
		var colLeft = 28;

		for ( var i = 0; i < vis.length; i++ )
		{
			var el = vis[i];
			var d = el._drift;
			if ( !d.hover ) d.t += dt;

			var deg, radius;
			if ( d.inner !== null )
			{
				deg = d.inner;
				radius = R * INNER_RATIO;
			}
			else
			{
				deg = SLOT_START + d.slot * SLOT_STEP + rot;
				radius = R;
			}

			var rad = deg * Math.PI / 180;
			var bx = cx + Math.cos( rad ) * radius;
			var by = cy + Math.sin( rad ) * radius;
			var dx = Math.sin( d.t * d.wx + d.px ) * d.ax * ( 1 - mix );
			var dy = Math.cos( d.t * d.wy + d.py ) * d.ay * ( 1 - mix );

			var tx = colLeft + el.offsetWidth / 2;
			var ty = colTop + i * colStep;

			var px = bx + dx;
			var py = by + dy;
			px = px + ( tx - px ) * mix;
			py = py + ( ty - py ) * mix;

			el.style.left = ( px - el.offsetWidth / 2 ).toFixed( 1 ) + "px";
			el.style.top = ( py - el.offsetHeight / 2 ).toFixed( 1 ) + "px";
		}
	}

	requestAnimationFrame( frame );
})();
