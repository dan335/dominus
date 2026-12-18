// schema.org structured data, emitted as a single @graph in <head>.
//
// Which nodes appear on a page is driven by the `jsonld` array on each entry in
// SEO.routes.

SEO.jsonLdNodes = {

  org: function() {
    return {
      '@type': 'Organization',
      '@id': SEO.ORIGIN + '/#organization',
      name: 'Dominus',
      url: SEO.ORIGIN + '/',
      logo: { '@type': 'ImageObject', url: SEO.abs(SEO.LOGO) },
      email: 'dan@dominusgame.net',
      founder: { '@type': 'Person', name: 'Daniel Phillips' },
      foundingDate: '2014-03-23',
      sameAs: SEO.SOCIAL
    };
  },

  website: function() {
    return {
      '@type': 'WebSite',
      '@id': SEO.ORIGIN + '/#website',
      url: SEO.ORIGIN + '/',
      name: 'Dominus',
      description: 'A free multiplayer strategy game of castles and vassals, played in a web browser.',
      inLanguage: 'en',
      publisher: { '@id': SEO.ORIGIN + '/#organization' }
    };
  },

  game: function() {
    return {
      '@type': 'VideoGame',
      '@id': SEO.ORIGIN + '/#game',
      name: 'Dominus',
      url: SEO.ORIGIN + '/',
      description: SEO.DEFAULT_DESC,
      image: SEO.abs(SEO.OG_IMAGE),
      screenshot: SEO.abs(SEO.SCREENSHOT),
      applicationCategory: 'GameApplication',
      gamePlatform: ['Web Browser'],
      operatingSystem: 'Any (web browser)',
      browserRequirements: 'Requires JavaScript.',
      playMode: 'MultiPlayer',
      genre: ['Strategy', 'Massively Multiplayer', '4X'],
      numberOfPlayers: { '@type': 'QuantitativeValue', minValue: 2 },
      inLanguage: 'en',
      datePublished: '2014-06-07',
      author: { '@type': 'Person', name: 'Daniel Phillips' },
      publisher: { '@id': SEO.ORIGIN + '/#organization' },
      isAccessibleForFree: true,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
        url: SEO.ORIGIN + '/games'
      }
    };
  },

  howto: function() {
    return {
      '@type': 'HowTo',
      '@id': SEO.ORIGIN + '/guide#howto',
      name: 'How to Play Dominus',
      description: 'Build villages, hire soldiers, take castles and gain vassals until everyone in the game is beneath you.',
      totalTime: 'PT10M',
      step: [
        { '@type': 'HowToStep', name: 'Build a village',
          url: SEO.ORIGIN + '/guide#start',
          text: 'Find a grain hex near your castle, make an army of cavalry, move it there and click Build Village. A village collects resources from the six hexes around it.' },
        { '@type': 'HowToStep', name: 'Hire soldiers',
          url: SEO.ORIGIN + '/guide#armies',
          text: 'Spend your income on footmen, archers, pikemen, cavalry and catapults to guard your castle and villages.' },
        { '@type': 'HowToStep', name: 'Take a castle',
          url: SEO.ORIGIN + '/guide#castles',
          text: "Attack another player's castle. If you win, they become your vassal and you get a share of their income." },
        { '@type': 'HowToStep', name: 'Become the Dominus',
          url: SEO.ORIGIN + '/guide#winning',
          text: 'When every other player in the game is your vassal, or a vassal of one of your vassals, you are the Dominus. Hold on until the countdown ends and you win.' }
      ]
    };
  },

  // The questions shown on the page (SEO.content.faq), so the two can't differ.
  faq: function() {
    if (!SEO.content.faq || !SEO.content.faq.length) return null;
    return {
      '@type': 'FAQPage',
      '@id': SEO.ORIGIN + '/#faq',
      mainEntity: SEO.content.faq.map(function(item) {
        return {
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            // plain text: markdown links become their text
            text: SEO.interp(item.a).replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
          }
        };
      })
    };
  },

  crumb: function(meta) {
    var trail = meta.crumb;
    if (!trail || !trail.length) return null;
    return {
      '@type': 'BreadcrumbList',
      itemListElement: trail.map(function(entry, i) {
        var item = { '@type': 'ListItem', position: i + 1, name: entry[1] };
        // google's guidance: the current page (last item) omits `item`
        if (entry[0]) item.item = SEO.ORIGIN + entry[0];
        return item;
      })
    };
  }
};


SEO.jsonLd = function(meta) {
  if (!meta || !meta.jsonld || !meta.jsonld.length) return null;

  var graph = [];
  meta.jsonld.forEach(function(key) {
    var builder = SEO.jsonLdNodes[key];
    if (!builder) return;
    var node = builder(meta);
    if (node) graph.push(node);
  });

  if (!graph.length) return null;
  return { '@context': 'https://schema.org', '@graph': graph };
};
