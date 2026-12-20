/**
 * Petaluma Music Showcase website forms.
 * Writes to the "Petaluma Music Showcase 2027 – Website Responses" Google Sheet.
 *
 * 1. Paste this whole file over the starter code in Apps Script and click Save.
 * 2. Pick "setup" in the function menu at the top and click Run. Approve the
 *    permissions (Advanced > Go to project > Allow). The log should say "All set".
 * 3. Deploy > New deployment > gear icon > Web app. Execute as: Me.
 *    Who has access: Anyone. Click Deploy and copy the Web app URL.
 */

var SHEET_ID = '1VO_lO-1NQq4bF8_uOlLEUoAN7o-Ipi7zPKxzFWLe1hI';
var NOTIFY = ['aidan@pca.tv', 'timorivetti@gmail.com'];

// Each form writes to a tab, in the same order as that tab's header row.
// A blank entry leaves a staff-only column empty.
var FORMS = {
  sponsors: {
    tab: 'Sponsors', label: 'Sponsor interest', title: 'business',
    columns: ['_received', '_new', 'business', 'contact', 'email', 'phone', 'website', 'level', 'preference', 'message']
  },
  bands: {
    tab: 'Bands', label: 'Band application', title: 'band',
    columns: ['_received', '_new', 'band', 'contact', 'email', 'phone', 'hometown', 'genre', 'members', 'originals',
              'bio', 'music', 'video', 'photo', 'social', 'cant', 'under21', 'played', 'agree', 'heard']
  },
  volunteers: {
    tab: 'Volunteers', label: 'Volunteer sign-up', title: 'name',
    columns: ['_received', '_new', 'name', 'email', 'phone', 'roles', 'nights', 'experience', 'heard']
  },
  fans: {
    tab: 'Fans', label: 'Updates sign-up', title: 'email',
    columns: ['_received', 'name', 'email', 'zip', 'wants', 'heard']
  },
  messages: {
    tab: 'Messages', label: 'Message', title: 'name',
    columns: ['_received', '_new', 'name', 'email', 'topic', 'message']
  }
};

function doPost(e) {
  var p = (e && e.parameters) || {};
  var value = function (key) { return (p[key] || []).join(', ').trim().slice(0, 5000); };

  // Bots fill the hidden field; people don't.
  if (value('website_url')) return reply('ok');

  var form = FORMS[value('form')];
  if (!form) return reply('unknown form');
  if (!value('email')) return reply('missing email');

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var row = form.columns.map(function (key) {
      if (key === '_received') return new Date();
      if (key === '_new') return 'New';
      var v = value(key);
      return /^[=+\-@]/.test(v) ? "'" + v : v; // never let a form answer run as a formula
    });
    book().getSheetByName(form.tab).appendRow(row);
  } finally {
    lock.releaseLock();
  }

  var lines = form.columns
    .filter(function (k) { return k.charAt(0) !== '_' && value(k); })
    .map(function (k) { return k + ': ' + value(k); });
  MailApp.sendEmail({
    to: NOTIFY.join(','),
    replyTo: value('email'),
    subject: 'Showcase website: ' + form.label + ' from ' + (value(form.title) || value('email')),
    body: lines.join('\n') + '\n\nAll responses: ' + book().getUrl()
  });
  return reply('ok');
}

function reply(text) {
  return ContentService.createTextOutput(text);
}

function book() {
  return SpreadsheetApp.openById(SHEET_ID);
}

// Run once from the editor: asks for permissions and checks every tab is there.
function setup() {
  var missing = Object.keys(FORMS).filter(function (k) { return !book().getSheetByName(FORMS[k].tab); })
    .map(function (k) { return FORMS[k].tab; });
  if (missing.length) throw new Error('Missing tabs: ' + missing.join(', '));
  Logger.log('All set. Email quota left today: ' + MailApp.getRemainingDailyQuota());
}
