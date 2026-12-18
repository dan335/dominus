// The words on this page come from SEO.content.home (lib/seo/seoContent.js),
// the same source the server renders for crawlers and /llms-full.txt, so the
// page people see and the page crawlers read can't drift apart.  SEO is an
// app-level global, read when the helpers run.

Template.landing.helpers({
  h1: function() {
    return SEO.content.home.h1;
  },

  lead: function() {
    return SEO.content.home.lead;
  },

  intro: function() {
    return new Spacebars.SafeString(SEO.md2html(SEO.content.home.md));
  },

  sections: function() {
    return SEO.content.home.sections.map(function(section) {
      return {
        id: section.id,
        title: section.title,
        html: new Spacebars.SafeString(SEO.md2html(section.md))
      };
    });
  }
});


Template.landing.events({
  'click #joinAGameButton': function(event, template) {
    event.preventDefault();
    SimpleRouter.go('/games');
  },

  'click #howToPlayButton': function(event, template) {
    event.preventDefault();
    SimpleRouter.go('/guide');
  }
})
