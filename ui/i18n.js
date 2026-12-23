// English and Arabic for the interface. The German text in the code is the key, so German needs no entry
// and a missing entry simply stays German. Exam content is marked lang="de" and is never touched.
// In a key, {n} stands for a number and {} for any text; {1}, {2} … put them into the translation.
const TEXTS = [
  // Navigation and pages
  ['Themen', 'Topics', 'المواضيع'],
  ['Sprechen', 'Speaking', 'المحادثة'],
  ['Redemittel', 'Phrases', 'العبارات'],
  ['Grammatik', 'Grammar', 'القواعد'],
  ['Mehr', 'More', 'المزيد'],
  ['Navigation', 'Navigation', 'التنقل'],
  ['B2 Trainer: telc B2 Diskussion', 'B2 Trainer: telc B2 discussion', 'B2 Trainer: مناقشة telc B2'],
  ['B2 Sprechtrainer', 'B2 speaking trainer', 'تدريب المحادثة B2'],
  ['Lädt …', 'Loading …', 'جارٍ التحميل …'],

  // Topic list
  ['telc Deutsch B2, mündliche Prüfung Teil 2', 'telc Deutsch B2, oral exam, part 2', 'الامتحان الشفهي telc Deutsch B2، الجزء 2'],
  ['Neues Thema', 'New topic', 'موضوع جديد'],
  ['Thema oder Nummer suchen', 'Search by topic or number', 'البحث عن موضوع أو رقم'],
  ['Lernstand', 'Progress', 'التقدّم'],
  ['Alle', 'All', 'الكل'],
  ['Offen', 'To do', 'متبقٍّ'],
  ['Gelernt', 'Learned', 'تم تعلّمه'],
  ['gelernt', 'learned', 'تم تعلّمها'],
  ['Ordnung und Kategorie', 'Order and category', 'الترتيب والفئة'],
  ['Nach Nummer', 'By number', 'حسب الرقم'],
  ['Nach Kategorie', 'By category', 'حسب الفئة'],
  ['Nur eine Kategorie', 'One category only', 'فئة واحدة فقط'],
  ['Freizeit & Gesundheit', 'Leisure & health', 'الترفيه والصحة'],
  ['Arbeit & Karriere', 'Work & career', 'العمل والمهنة'],
  ['Umwelt & Mobilität', 'Environment & transport', 'البيئة والتنقّل'],
  ['Gesellschaft & Politik', 'Society & politics', 'المجتمع والسياسة'],
  ['Bildung & Technologie', 'Education & technology', 'التعليم والتكنولوجيا'],
  ['Themen werden geladen …', 'Loading topics …', 'جارٍ تحميل المواضيع …'],
  ['Kein Thema gefunden.', 'No topic found.', 'لم يتم العثور على أي موضوع.'],
  ['{n} von {n} Themen gelernt', '{1} of {2} topics learned', 'المواضيع التي تم تعلّمها: {1} من {2}'],
  ['{n} von {n} gelernt', '{1} of {2} learned', 'تم تعلّم {1} من {2}'],
  ['{n} Prozent gelernt', '{1} percent learned', 'تم تعلّم {1} بالمئة'],
  ['{n} Themen mit Prüfungsfokus sind noch offen', 'Exam focus topics still to do: {1}', 'مواضيع مهمة للامتحان متبقية: {1}'],
  ['Alle Themen mit Prüfungsfokus gelernt', 'All exam focus topics learned', 'تم تعلّم كل المواضيع المهمة للامتحان'],
  ['Beginnen: {}', 'Start: {1}', 'البدء: {1}'],
  ['Weiter: {}', 'Continue: {1}', 'المتابعة: {1}'],
  ['Ganze Prüfung sprechen', 'Practise the full exam', 'التدرّب على الامتحان كاملًا'],
  ['20 Minuten Vorbereitung, dann alle drei Teile', '20 minutes to prepare, then all three parts', '20 دقيقة للتحضير، ثم الأجزاء الثلاثة'],
  ['Prüfungsfokus', 'Exam focus', 'مهم للامتحان'],
  ['Dieses Thema ist für die Prüfung besonders wichtig.', 'This topic is especially important for the exam.', 'هذا الموضوع مهم جدًا للامتحان.'],

  // One topic
  ['Thema {n} von {n}', 'Topic {1} of {2}', 'الموضوع {1} من {2}'],
  ['Thema {n}', 'Topic {1}', 'الموضوع {1}'],
  ['Spickzettel: Vokabeln und Redemittel', 'Cheat sheet: vocabulary and phrases', 'ورقة المراجعة: مفردات وعبارات'],
  ['Spickzettel', 'Cheat sheet', 'ورقة المراجعة'],
  ['Bearbeiten', 'Edit', 'تعديل'],
  ['Mehr Aktionen', 'More actions', 'إجراءات أخرى'],
  ['Änderungen sichern', 'Save changes', 'حفظ التعديلات'],
  ['Als PDF exportieren', 'Export as PDF', 'التصدير كملف PDF'],
  ['Thema zurücksetzen', 'Reset topic', 'إعادة الموضوع إلى الأصل'],
  ['Sprechen üben', 'Practise speaking', 'التدرّب على المحادثة'],
  ['Als gelernt markieren', 'Mark as learned', 'تحديد كمتعلَّم'],
  ['Ansicht', 'View', 'العرض'],
  ['Vorlage', 'Template', 'النموذج'],
  ['Text', 'Text', 'النص'],
  ['Vokabeln', 'Vocabulary', 'المفردات'],
  ['Einleitung', 'Introduction', 'المقدمة'],
  ['Dafür', 'For', 'مع'],
  ['Dagegen', 'Against', 'ضد'],
  ['Persönliche Erfahrung', 'Personal experience', 'التجربة الشخصية'],
  ['Dialog, Schritt für Schritt', 'Dialogue, step by step', 'الحوار خطوة بخطوة'],
  ['Fazit', 'Conclusion', 'الخلاصة'],
  ['Thema und Text vorstellen', 'Introduce the topic and text', 'تقديم الموضوع والنص'],
  ['Zwei Vorteile nennen', 'Give two advantages', 'ذكر ميزتين'],
  ['Vorteil und zwei Nachteile nennen', 'Give one advantage and two disadvantages', 'ذكر ميزة وعيبين'],
  ['Nachteil und eigene Erfahrung nennen', 'Give a disadvantage and your own experience', 'ذكر عيب وتجربة شخصية'],
  ['Fazit ziehen', 'Conclude', 'الوصول إلى خلاصة'],
  ['A · {n}. {}', 'A · {1}. {2}', 'A · {1}. {2}'],
  ['B · {n}. {}', 'B · {1}. {2}', 'B · {1}. {2}'],
  ['{n} · {}', '{1} · {2}', '{1} · {2}'],
  ['Text zum Thema', 'Text on the topic', 'نص الموضوع'],
  ['Hinweis:', 'Note:', 'ملاحظة:'],
  ['Anhören', 'Listen', 'استماع'],
  ['Übersetzen', 'Translate', 'ترجمة'],
  ['Übersetzung wird geladen …', 'Loading translation …', 'جارٍ تحميل الترجمة …'],
  ['Noch keine Argumente.', 'No arguments yet.', 'لا توجد حجج بعد.'],

  // Editing
  ['Wird automatisch gespeichert', 'Saved automatically', 'يتم الحفظ تلقائيًا'],
  ['Ganzen Block markieren', 'Select the whole block', 'تحديد الفقرة كاملة'],
  ['Fett', 'Bold', 'خط عريض'],
  ['Unterstreichen', 'Underline', 'تسطير'],
  ['Aufzählung', 'Bullet list', 'قائمة نقطية'],
  ['Gelb markieren', 'Highlight in yellow', 'تمييز بالأصفر'],
  ['Blau markieren', 'Highlight in blue', 'تمييز بالأزرق'],
  ['Rot markieren', 'Highlight in red', 'تمييز بالأحمر'],
  ['Grün markieren', 'Highlight in green', 'تمييز بالأخضر'],
  ['Formatierung löschen', 'Clear formatting', 'إزالة التنسيق'],
  ['Rückgängig', 'Undo', 'تراجع'],
  ['Rückgängig (Strg+Z)', 'Undo (Ctrl+Z)', 'تراجع (Ctrl+Z)'],
  ['Wiederholen', 'Redo', 'إعادة'],
  ['Wiederholen (Strg+Y)', 'Redo (Ctrl+Y)', 'إعادة (Ctrl+Y)'],
  ['Fertig', 'Done', 'تم'],
  ['Vokabel speichern', 'Save word', 'حفظ الكلمة'],
  ['Schließen', 'Close', 'إغلاق'],
  ['Liste', 'List', 'قائمة'],
  ['Ignorieren', 'Ignore', 'تجاهل'],
  ['Mit Übersetzung bearbeiten', 'Edit with translation', 'التعديل مع الترجمة'],
  ['Löschen', 'Delete', 'حذف'],
  ['Argument hinzufügen', 'Add argument', 'إضافة حجة'],
  ['Satz hinzufügen', 'Add sentence', 'إضافة جملة'],
  ['Text bearbeiten', 'Edit text', 'تعديل النص'],
  ['Automatisch übersetzen', 'Translate automatically', 'ترجمة تلقائية'],
  ['Wird übersetzt …', 'Translating …', 'جارٍ الترجمة …'],
  ['Deutsch', 'German', 'الألمانية'],
  ['Englisch', 'English', 'الإنجليزية'],
  ['Arabisch', 'Arabic', 'العربية'],
  ['Abbrechen', 'Cancel', 'إلغاء'],
  ['Speichern', 'Save', 'حفظ'],
  ['Redemittel bearbeiten', 'Edit phrase', 'تعديل العبارة'],
  ['Rückgängig ausgeführt', 'Undone', 'تم التراجع'],
  ['Wiederholen ausgeführt', 'Redone', 'تمت الإعادة'],
  ['Keine weiteren Änderungen zum Rückgängig machen.', 'Nothing more to undo.', 'لا توجد تعديلات أخرى للتراجع عنها.'],
  ['Keine weiteren Änderungen zum Wiederholen.', 'Nothing more to redo.', 'لا توجد تعديلات أخرى لإعادتها.'],
  ['Möchten Sie dieses Argument wirklich löschen?', 'Delete this argument?', 'هل تريد حذف هذه الحجة؟'],
  ['Möchten Sie diese Phrase wirklich löschen?', 'Delete this phrase?', 'هل تريد حذف هذه العبارة؟'],
  ['Übersetzung fehlgeschlagen.', 'Translation failed.', 'فشلت الترجمة.'],
  ['Erfolgreich gespeichert! Änderungen für Thema {n} wurden gesichert.', 'Saved. Your changes to topic {1} are stored.', 'تم الحفظ. تم تخزين التعديلات على الموضوع {1}.'],
  ['Möchten Sie dieses Thema wirklich komplett in den Originalzustand zurücksetzen? Bitte geben Sie "LÖSCHEN" zur Bestätigung ein:', 'Reset this topic completely to its original state?\n\nType "DELETE" to confirm:', 'هل تريد إعادة هذا الموضوع بالكامل إلى حالته الأصلية؟\n\nللتأكيد اكتب "حذف":'],
  ['Möchten Sie dieses Thema wirklich komplett in den Originalzustand zurücksetzen? Bitte geben Sie Ihr Passwort zur Bestätigung ein:', 'Reset this topic completely to its original state?\n\nEnter your password to confirm:', 'هل تريد إعادة هذا الموضوع بالكامل إلى حالته الأصلية؟\n\nللتأكيد أدخل كلمة المرور:'],
  ['LÖSCHEN', 'DELETE', 'حذف'],
  ['Aktion abgebrochen. Passwort falsch.', 'Cancelled. Wrong password.', 'تم الإلغاء. كلمة المرور غير صحيحة.'],
  ['Zurückgesetzt!', 'Topic reset.', 'تمت إعادة الموضوع إلى الأصل.'],

  // Vocabulary
  ['Darstellung', 'Appearance', 'المظهر'],
  ['Inhalt', 'Content', 'المحتوى'],
  ['Umfang', 'Range', 'النطاق'],
  ['Karten', 'Cards', 'بطاقات'],
  ['Dieses Thema', 'This topic', 'هذا الموضوع'],
  ['Alle Themen', 'All topics', 'كل المواضيع'],
  ['{n} von {n} Wörtern gelernt', '{1} of {2} words learned', 'الكلمات التي تم تعلّمها: {1} من {2}'],
  ['Neue Vokabel', 'New word', 'كلمة جديدة'],
  ['Vokabel', 'Word', 'كلمة'],
  ['Noch keine Vokabeln. Leg eine an, oder schalte „Bearbeiten“ ein und markiere ein Wort im Text.', 'No words yet. Add one, or turn on “Edit” and select a word in the text.', 'لا توجد مفردات بعد. يمكن إضافة كلمة، أو تشغيل «تعديل» وتحديد كلمة في النص.'],
  ['Hier sind noch keine Vokabeln.', 'No words here yet.', 'لا توجد مفردات هنا بعد.'],
  ['{}, umdrehen', '{1}, turn over', '{1}، قلب البطاقة'],
  ['Zurückdrehen', 'Turn back', 'إرجاع البطاقة'],
  ['Wort oder Wendung auf Deutsch', 'German word or expression', 'كلمة أو تعبير بالألمانية'],
  ['Im Wörterbuch nachschlagen', 'Look up in the dictionary', 'البحث في القاموس'],
  ['Wortart', 'Word type', 'نوع الكلمة'],
  ['Nomen', 'Noun', 'اسم'],
  ['Verb', 'Verb', 'فعل'],
  ['Adjektiv', 'Adjective', 'صفة'],
  ['Adverb', 'Adverb', 'ظرف'],
  ['Präposition', 'Preposition', 'حرف جر'],
  ['Konjunktion', 'Conjunction', 'أداة ربط'],
  ['Redewendung', 'Expression', 'تعبير'],
  ['Redewendung oder Phrase', 'Expression or phrase', 'تعبير أو عبارة'],
  ['Vokabel wirklich löschen?', 'Delete this word?', 'هل تريد حذف هذه الكلمة؟'],
  ['Existiert bereits in Thema {n} ({}): "{}"', 'Already in topic {1} ({2}): "{3}"', 'موجودة في الموضوع {1} ({2}): "{3}"'],
  ['Analysiere Kontext für "{}"...', 'Looking up "{1}" …', 'جارٍ تحليل "{1}" …'],
  ['Hinzugefügt: "{}" ({})', 'Added: "{1}" ({2})', 'تمت الإضافة: "{1}" ({2})'],
  ['Bitte zuerst ein deutsches Wort eingeben.', 'Enter a German word first.', 'أدخل كلمة ألمانية أولًا.'],
  ['Wörterbuch analysiert Wort...', 'Looking up the word …', 'جارٍ البحث في القاموس …'],
  ['Wörterbuch: {} ({})', 'Dictionary: {1} ({2})', 'القاموس: {1} ({2})'],
  ['Analysiert', 'found', 'تم التحليل'],
  ['Bitte mindestens das deutsche Wort eingeben.', 'Enter at least the German word.', 'أدخل الكلمة الألمانية على الأقل.'],
  ['Dieses Wort existiert bereits in Thema {n} ({}) als "{}"!', 'This word is already in topic {1} ({2}) as "{3}".', 'هذه الكلمة موجودة في الموضوع {1} ({2}) بصيغة "{3}".'],
  ['Vokabeltypen für dieses Thema korrigiert!', 'Word types for this topic corrected.', 'تم تصحيح أنواع الكلمات في هذا الموضوع.'],

  // Phrases and grammar
  ['Sätze für die Diskussion. Wenige sicher können ist besser als viele halb.', 'Sentences for the discussion. A few you know well beat many you half know.', 'جمل للمناقشة. إتقان القليل أفضل من معرفة الكثير بشكل ناقص.'],
  ['Noch keine Sätze.', 'No sentences yet.', 'لا توجد جمل بعد.'],
  ['Den Text wiedergeben', 'Summarise the text', 'تلخيص النص'],
  ['Vor- und Nachteile nennen', 'Name pros and cons', 'ذكر المزايا والعيوب'],
  ['Die eigene Meinung sagen', 'Give your opinion', 'التعبير عن الرأي'],
  ['Begründen und Beispiele geben', 'Give reasons and examples', 'التعليل وإعطاء أمثلة'],
  ['Zustimmen', 'Agree', 'الموافقة'],
  ['Höflich widersprechen', 'Disagree politely', 'الاعتراض بلباقة'],
  ['Auf den Partner eingehen', 'Respond to your partner', 'التفاعل مع الشريك'],
  ['Nachfragen und den Partner einbeziehen', 'Ask questions and involve your partner', 'طرح الأسئلة وإشراك الشريك'],
  ['Einen Kompromiss finden', 'Find a compromise', 'إيجاد حل وسط'],
  ['Die Diskussion abschließen', 'Close the discussion', 'إنهاء المناقشة'],
  ['Vorschläge machen', 'Make suggestions', 'تقديم اقتراحات'],
  ['Auf Vorschläge reagieren', 'React to suggestions', 'الرد على الاقتراحات'],
  ['Aufgaben verteilen und zusammenfassen', 'Share out tasks and sum up', 'توزيع المهام والتلخيص'],
  ['Über Erfahrungen erzählen', 'Talk about experiences', 'التحدث عن التجارب'],
  ['Zeit gewinnen', 'Gain time', 'كسب الوقت'],
  ['Meinung äußern', 'Give an opinion', 'إبداء الرأي'],
  ['Zustimmung', 'Agreement', 'الموافقة'],
  ['Widerspruch', 'Disagreement', 'الاعتراض'],
  ['Einschränkung', 'Limitation', 'التحفّظ'],
  ['Abschluss', 'Closing', 'الختام'],
  ['Die wichtigsten Strukturen von A1 bis B2, mit Beispielen zum Anhören.', 'The key structures from A1 to B2, with examples to listen to.', 'أهم القواعد من A1 إلى B2، مع أمثلة للاستماع.'],
  ['Verben', 'Verbs', 'الأفعال'],
  ['Satzbau', 'Sentence structure', 'بناء الجملة'],
  ['Fälle', 'Cases', 'الحالات الإعرابية'],
  ['Adjektive', 'Adjectives', 'الصفات'],
  ['Präpositionen', 'Prepositions', 'حروف الجر'],
  ['Niveau', 'Level', 'المستوى'],
  ['Für dieses Niveau gibt es noch keine Themen.', 'No topics for this level yet.', 'لا توجد مواضيع لهذا المستوى بعد.'],

  // Settings
  ['Darstellung, Stimme, Daten und Konto', 'Appearance, voice, data and account', 'المظهر والصوت والبيانات والحساب'],
  ['Farben', 'Colours', 'الألوان'],
  ['Hell', 'Light', 'فاتح'],
  ['Dunkel', 'Dark', 'داكن'],
  ['Automatisch', 'Automatic', 'تلقائي'],
  ['Textgröße', 'Text size', 'حجم النص'],
  ['Klein', 'Small', 'صغير'],
  ['Normal', 'Normal', 'عادي'],
  ['Groß', 'Large', 'كبير'],
  ['Stimme beim Vorlesen', 'Reading voice', 'صوت القراءة'],
  ['Stimme', 'Voice', 'الصوت'],
  ['Standard-Stimme', 'Default voice', 'الصوت الافتراضي'],
  ['Sprechtempo', 'Speed', 'سرعة الكلام'],
  ['Langsam (0,8)', 'Slow (0.8)', 'بطيء (0.8)'],
  ['Normal (1,0)', 'Normal (1.0)', 'عادي (1.0)'],
  ['Schnell (1,2)', 'Fast (1.2)', 'سريع (1.2)'],
  ['Konto und Sprechübung', 'Account and speaking practice', 'الحساب وتدريب المحادثة'],
  ['Benutzerprofil', 'User profile', 'الملف الشخصي'],
  ['Anmelden, um Bearbeitungen und Fortschritt zu synchronisieren', 'Sign in to sync your edits and progress', 'تسجيل الدخول لمزامنة التعديلات والتقدّم'],
  ['Einstellungen der Sprechübung', 'Speaking practice settings', 'إعدادات تدريب المحادثة'],
  ['Übersetzung, Stimme des Partners, Zugangscode', 'Translation, partner’s voice, access code', 'الترجمة، صوت الشريك، رمز الدخول'],
  ['Daten', 'Data', 'البيانات'],
  ['Backup speichern', 'Save backup', 'حفظ نسخة احتياطية'],
  ['Alle Themen, Vokabeln und dein Fortschritt in einer Datei', 'All topics, words and your progress in one file', 'كل المواضيع والمفردات والتقدّم في ملف واحد'],
  ['Backup einspielen', 'Restore backup', 'استعادة نسخة احتياطية'],
  ['Ersetzt die Daten auf diesem Gerät', 'Replaces the data on this device', 'تستبدل البيانات على هذا الجهاز'],
  ['template.json exportieren', 'Export template.json', 'تصدير template.json'],
  ['Nur die Vorlagen der Themen', 'Only the topic templates', 'نماذج المواضيع فقط'],
  ['App neu laden', 'Reload the app', 'إعادة تحميل التطبيق'],
  ['Holt die neueste Version', 'Gets the latest version', 'لجلب أحدث إصدار'],
  ['Update geladen! Bitte laden Sie die Seite neu, um die neueste Version zu nutzen.', 'Update ready. Reload the page to use the latest version.', 'التحديث جاهز. أعد تحميل الصفحة لاستخدام أحدث إصدار.'],

  // Account
  ['Konto', 'Account', 'الحساب'],
  ['Anmelden oder registrieren', 'Sign in or register', 'تسجيل الدخول أو إنشاء حساب'],
  ['Anmelden', 'Sign in', 'تسجيل الدخول'],
  ['Registrieren', 'Register', 'إنشاء حساب'],
  ['E-Mail-Adresse', 'Email address', 'البريد الإلكتروني'],
  ['Passwort', 'Password', 'كلمة المرور'],
  ['Benutzername', 'User name', 'اسم المستخدم'],
  ['Passwort (mindestens 6 Zeichen)', 'Password (at least 6 characters)', 'كلمة المرور (6 أحرف على الأقل)'],
  ['Passwort bestätigen', 'Confirm password', 'تأكيد كلمة المرور'],
  ['Konto erstellen', 'Create account', 'إنشاء الحساب'],
  ['Benutzername ändern', 'Change user name', 'تغيير اسم المستخدم'],
  ['Abmelden', 'Sign out', 'تسجيل الخروج'],
  ['Nutzer', 'User', 'مستخدم'],
  ['Firebase ist offline.', 'The sign-in service cannot be reached.', 'لا يمكن الوصول إلى خدمة تسجيل الدخول.'],
  ['Bitte ausfüllen.', 'Please fill in both fields.', 'يرجى ملء الحقلين.'],
  ['Erfolgreich eingeloggt!', 'Signed in.', 'تم تسجيل الدخول.'],
  ['Login Fehler: {}', 'Sign-in error: {1}', 'خطأ في تسجيل الدخول: {1}'],
  ['Alle Felder sind erforderlich.', 'All fields are required.', 'جميع الحقول مطلوبة.'],
  ['Die Passwörter stimmen nicht überein.', 'The passwords do not match.', 'كلمتا المرور غير متطابقتين.'],
  ['Passwort muss mind. 6 Zeichen lang sein.', 'The password needs at least 6 characters.', 'يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.'],
  ['Konto erfolgreich erstellt!', 'Account created.', 'تم إنشاء الحساب.'],
  ['Registrierungsfehler: {}', 'Registration error: {1}', 'خطأ في إنشاء الحساب: {1}'],
  ['Name erfolgreich aktualisiert.', 'Name updated.', 'تم تحديث الاسم.'],
  ['Fehler beim Aktualisieren: {}', 'Update error: {1}', 'خطأ في التحديث: {1}'],

  // Backup and import
  ['Backup wird nun in die Cloud von {} geladen. Bitte warte einen Moment...', 'Uploading the backup to the cloud of {1}. Please wait a moment …', 'جارٍ رفع النسخة الاحتياطية إلى حساب {1}. يرجى الانتظار قليلًا …'],
  ['Erfolg! Das Vollbackup wurde importiert und dauerhaft mit deinem Cloud-Account verknüpft!', 'The backup was restored and saved to your cloud account.', 'تمت استعادة النسخة الاحتياطية وحفظها في الحساب السحابي.'],
  ['Das Backup ist lokal da, aber beim Upload in die Cloud gab es einen Fehler: {}', 'The backup is on this device, but uploading it failed: {1}', 'النسخة الاحتياطية موجودة على الجهاز، لكن فشل رفعها: {1}'],
  ['Vollbackup erfolgreich lokal (Offline-Modus) importiert!', 'The backup was restored on this device.', 'تمت استعادة النسخة الاحتياطية على هذا الجهاز.'],
  ['Die importierte Datei ist leer.', 'The file is empty.', 'الملف فارغ.'],
  ['Grammatik-Daten erfolgreich aktualisiert!', 'Grammar data updated.', 'تم تحديث بيانات القواعد.'],
  ['Handelt es sich bei dieser Datei um klassische Themen (topics.json)? [OK] = Ja, klassische Themen [Abbrechen] = Nein, Vorlagen (template.json)', 'Does this file hold classic topics (topics.json)?\n\n[OK] = Yes, classic topics\n[Cancel] = No, templates (template.json)', 'هل يحتوي هذا الملف على المواضيع القديمة (topics.json)؟\n\n[موافق] = نعم، المواضيع القديمة\n[إلغاء] = لا، النماذج (template.json)'],
  ['Klassische Themen erfolgreich eingelesen! (Schreibgeschützt)', 'Classic topics loaded (read only).', 'تم تحميل المواضيع القديمة (للقراءة فقط).'],
  ['Vorlagen erfolgreich eingelesen!', 'Templates loaded.', 'تم تحميل النماذج.'],
  ['Ungültiges Dateiformat!', 'Invalid file format.', 'صيغة الملف غير صالحة.'],
  ['Fehler beim Einlesen der JSON-Datei.', 'The JSON file could not be read.', 'تعذّرت قراءة ملف JSON.'],

  // New topic
  ['Titel', 'Title', 'العنوان'],
  ['z. B. Homeoffice oder Büroarbeit?', 'e.g. Homeoffice oder Büroarbeit?', 'مثلًا: Homeoffice oder Büroarbeit?'],
  ['Kategorie', 'Category', 'الفئة'],
  ['Symbol', 'Symbol', 'الرمز'],
  ['Der vollständige Text zum Thema', 'The full text on the topic', 'النص الكامل للموضوع'],
  ['Thema anlegen', 'Create topic', 'إنشاء الموضوع'],
  ['Bitte geben Sie einen Titel für die Diskussion ein.', 'Enter a title for the topic.', 'أدخل عنوانًا للموضوع.'],
  ['Neue Diskussion #{n} hinzugefügt!', 'Topic {1} added.', 'تمت إضافة الموضوع {1}.'],

  // Speaking: start page
  ['Mündliche Prüfung telc Deutsch B2. Sprich, lies nicht nur.', 'telc Deutsch B2 oral exam. Speak, don’t just read.', 'الامتحان الشفهي telc Deutsch B2. المهم هو التحدث، لا القراءة فقط.'],
  ['Du hast eine laufende Übung.', 'You have a practice in progress.', 'لديك تدريب لم ينتهِ بعد.'],
  ['Fortsetzen', 'Continue', 'متابعة'],
  ['Verwerfen', 'Discard', 'تجاهل'],
  ['Ganze Prüfung', 'Full exam', 'الامتحان كاملًا'],
  ['Prüfung starten', 'Start the exam', 'بدء الامتحان'],
  ['Einen Teil üben', 'Practise one part', 'التدرّب على جزء واحد'],
  ['Über Erfahrungen sprechen', 'Talk about experiences', 'التحدث عن التجارب'],
  ['Diskussion', 'Discussion', 'المناقشة'],
  ['Gemeinsam etwas planen', 'Plan something together', 'التخطيط معًا'],
  ['Erzähl etwa anderthalb Minuten und beantworte Fragen.', 'Talk for about a minute and a half and answer questions.', 'التحدث لمدة دقيقة ونصف تقريبًا والإجابة عن الأسئلة.'],
  ['Diskutiert über einen Text und sucht eine Lösung.', 'Discuss a text and look for a solution.', 'مناقشة نص والبحث عن حل.'],
  ['Macht Vorschläge und einigt euch auf einen Plan.', 'Make suggestions and agree on a plan.', 'تقديم اقتراحات والاتفاق على خطة.'],
  ['Hilfen', 'Help', 'مساعدة'],
  ['Redemittel zum Anhören', 'Phrases to listen to', 'عبارات للاستماع'],
  ['Für alle drei Teile, mit Übersetzung', 'For all three parts, with translation', 'للأجزاء الثلاثة، مع الترجمة'],
  ['Einstellungen', 'Settings', 'الإعدادات'],
  ['Stimme, Übersetzung, KI-Partner', 'Voice, translation, AI partner', 'الصوت، الترجمة، شريك الذكاء الاصطناعي'],
  ['Letzte Übungen', 'Recent practice', 'آخر التدريبات'],
  ['{} · zu zweit', '{1} · in pairs', '{1} · مع شريك'],
  ['{} · {n} Wörter', '{1} · {2} words', '{1} · عدد الكلمات: {2}'],

  // Speaking: setup
  ['Mit wem übst du?', 'Who are you practising with?', 'مع من تتدرّب؟'],
  ['Allein, mit festem Skript', 'Alone, with a fixed script', 'بمفردي، مع نص ثابت'],
  ['Funktioniert offline. Der Partner spricht, versteht dich aber nicht.', 'Works offline. The partner speaks but does not understand you.', 'يعمل دون إنترنت. الشريك يتحدث لكنه لا يفهم كلامك.'],
  ['Allein, mit KI-Partner', 'Alone, with an AI partner', 'بمفردي، مع شريك الذكاء الاصطناعي'],
  ['Noch nicht eingerichtet oder keine Verbindung.', 'Not set up yet, or no connection.', 'غير مُعدّ بعد أو لا يوجد اتصال.'],
  ['Reagiert auf das, was du sagst, und gibt dir danach Rückmeldung. Dein Text wird dafür an den KI-Dienst Claude geschickt.', 'Responds to what you say and gives feedback afterwards. Your text is sent to the AI service Claude for this.', 'يتفاعل مع كلامك ويقدّم ملاحظات بعد ذلك. لهذا يُرسل نصك إلى خدمة الذكاء الاصطناعي Claude.'],
  ['Trag zuerst in den Einstellungen den Zugangscode ein.', 'First enter the access code in the settings.', 'أدخل رمز الدخول في الإعدادات أولًا.'],
  ['Zu zweit an einem Handy', 'In pairs on one phone', 'شخصان على هاتف واحد'],
  ['Am nächsten an der echten Prüfung. Legt das Handy zwischen euch.', 'Closest to the real exam. Put the phone between you.', 'الأقرب إلى الامتحان الحقيقي. ضعا الهاتف بينكما.'],
  ['Deine Position (allein)', 'Your position (alone)', 'موقفك (عند التدرّب بمفردك)'],
  ['Eher dafür', 'Rather for', 'أميل إلى التأييد'],
  ['Eher dagegen', 'Rather against', 'أميل إلى المعارضة'],
  ['Thema', 'Topic', 'الموضوع'],
  ['Thema suchen', 'Search topics', 'البحث عن موضوع'],
  ['Zufällig', 'Random', 'عشوائي'],
  ['Wie in der Prüfung: Du weißt vorher nicht, was kommt.', 'Like in the exam: you don’t know in advance what comes.', 'كما في الامتحان: لا تعرف مسبقًا ما سيأتي.'],
  ['Schon geübt', 'Already practised', 'تم التدرّب عليه'],
  ['Dein Thema für Teil 1 wählst du in der Vorbereitung. Teil 2 und 3 werden ausgelost.', 'You choose your topic for part 1 while preparing. Parts 2 and 3 are drawn at random.', 'يتم اختيار موضوع الجزء 1 أثناء التحضير. الجزآن 2 و3 يُختاران عشوائيًا.'],
  ['Vorbereitung starten', 'Start preparing', 'بدء التحضير'],

  // Speaking: exercise
  ['Vorbereitung', 'Preparation', 'التحضير'],
  ['Deine Position: eher dafür', 'Your position: rather for', 'موقفك: تميل إلى التأييد'],
  ['Deine Position: eher dagegen', 'Your position: rather against', 'موقفك: تميل إلى المعارضة'],
  ['Nur Stichworte. Ganze Sätze hindern dich am freien Sprechen.', 'Keywords only. Full sentences keep you from speaking freely.', 'كلمات مفتاحية فقط. الجمل الكاملة تعيق التحدث بحرية.'],
  ['Notizen zu Teil {n}', 'Notes for part {1}', 'ملاحظات الجزء {1}'],
  ['Stichworte', 'Keywords', 'كلمات مفتاحية'],
  ['Dein Thema', 'Your topic', 'موضوعك'],
  ['Jetzt sprechen', 'Speak now', 'التحدث الآن'],
  ['Übung wirklich abbrechen?', 'Stop this practice?', 'هل تريد إيقاف التدريب؟'],
  ['Redemittel für diesen Teil', 'Phrases for this part', 'عبارات لهذا الجزء'],
  ['Teil {}: {}', 'Part {1}: {2}', 'الجزء {1}: {2}'],
  ['Teil {}', 'Part {1}', 'الجزء {1}'],
  ['Beenden', 'Finish', 'إنهاء'],
  ['Weiter zu Teil {n}', 'Go to part {1}', 'إلى الجزء {1}'],
  ['Aufgabe und Notizen', 'Task and notes', 'المهمة والملاحظات'],
  ['Sprich, oder tippe hier', 'Speak, or type here', 'تحدّث أو اكتب هنا'],
  ['Tippe hier, was du sagst', 'Type what you say here', 'اكتب هنا ما تقوله'],
  ['Deine Antwort', 'Your answer', 'إجابتك'],
  ['Senden', 'Send', 'إرسال'],
  ['Ich habe laut geantwortet', 'I answered out loud', 'أجبت بصوت عالٍ'],
  ['Du', 'You', 'أنت'],
  ['Partner', 'Partner', 'الشريك'],
  ['Dein Partner überlegt …', 'Your partner is thinking …', 'الشريك يفكّر …'],
  ['Noch einmal versuchen', 'Try again', 'إعادة المحاولة'],
  ['Das Gespräch ist zu Ende.', 'The conversation is over.', 'انتهت المحادثة.'],
  ['Du bist dran.', 'Your turn.', 'حان دورك.'],
  ['Ich habe nichts gehört. Versuch es noch einmal oder tippe.', 'I heard nothing. Try again or type.', 'لم أسمع شيئًا. حاول مجددًا أو اكتب.'],
  ['Ich höre zu …', 'Listening …', 'أستمع إليك …'],
  ['Sag oder tippe zuerst etwas.', 'Say or type something first.', 'قل شيئًا أو اكتبه أولًا.'],
  ['(laut gesprochen)', '(spoken out loud)', '(قيل بصوت عالٍ)'],
  ['Das Mikrofon ist nicht erlaubt. Erlaube es in den Browser-Einstellungen oder tippe deine Antwort.', 'The microphone is blocked. Allow it in the browser settings or type your answer.', 'الميكروفون غير مسموح به. اسمح به في إعدادات المتصفح أو اكتب إجابتك.'],
  ['Die Spracherkennung braucht eine Internetverbindung. Du kannst deine Antwort tippen.', 'Speech recognition needs an internet connection. You can type your answer.', 'التعرّف على الكلام يحتاج إلى الإنترنت. يمكنك كتابة إجابتك.'],
  ['Die Spracherkennung funktioniert hier nicht. Du kannst deine Antwort tippen.', 'Speech recognition does not work here. You can type your answer.', 'التعرّف على الكلام لا يعمل هنا. يمكنك كتابة إجابتك.'],
  ['Tippt auf den Buchstaben der Person, die gerade spricht. So seht ihr am Ende, ob beide gleich viel gesprochen haben.', 'Tap the letter of the person who is speaking. At the end you see whether you both spoke equally.', 'اضغطا على حرف الشخص الذي يتحدث الآن. في النهاية يظهر إن كان كلاكما قد تحدث بالقدر نفسه.'],
  ['A erzählt etwa anderthalb Minuten.', 'A talks for about a minute and a half.', 'يتحدث A لمدة دقيقة ونصف تقريبًا.'],
  ['B stellt ein bis zwei Fragen, A antwortet.', 'B asks one or two questions, A answers.', 'يطرح B سؤالًا أو سؤالين، ويجيب A.'],
  ['Dann wechselt ihr: B erzählt, A fragt.', 'Then swap: B talks, A asks.', 'ثم تبادل الأدوار: يتحدث B ويسأل A.'],
  ['Sagt kurz, worum es im Text geht.', 'Say briefly what the text is about.', 'ذكر موضوع النص باختصار.'],
  ['Nennt Argumente und geht auf die Argumente der anderen Person ein.', 'Give arguments and respond to the other person’s arguments.', 'تقديم الحجج والرد على حجج الشخص الآخر.'],
  ['Erzählt von eigenen Erfahrungen.', 'Talk about your own experiences.', 'التحدث عن التجارب الشخصية.'],
  ['Sucht eine Lösung, mit der beide leben können.', 'Look for a solution you can both accept.', 'البحث عن حل يقبله الطرفان.'],
  ['Macht abwechselnd Vorschläge.', 'Take turns making suggestions.', 'تقديم الاقتراحات بالتناوب.'],
  ['Reagiert auf jeden Vorschlag: zustimmen, ablehnen, ändern.', 'React to every suggestion: accept, reject, change.', 'الرد على كل اقتراح: قبول أو رفض أو تعديل.'],
  ['Klärt alle Punkte auf dem Blatt.', 'Settle every point on the sheet.', 'توضيح كل النقاط في الورقة.'],
  ['Fasst am Ende zusammen, wer was macht.', 'At the end, sum up who does what.', 'في النهاية تلخيص من سيفعل ماذا.'],
  ['Ihr könnt das Gespräch aufnehmen und danach anhören. Die Aufnahme bleibt auf diesem Gerät.', 'You can record the conversation and listen to it afterwards. The recording stays on this device.', 'يمكنكما تسجيل المحادثة والاستماع إليها لاحقًا. يبقى التسجيل على هذا الجهاز.'],
  ['Aufnahme starten', 'Start recording', 'بدء التسجيل'],
  ['Aufnahme läuft.', 'Recording.', 'التسجيل جارٍ.'],
  ['Das Mikrofon ist nicht erlaubt. Ihr könnt auch ohne Aufnahme üben.', 'The microphone is blocked. You can also practise without recording.', 'الميكروفون غير مسموح به. يمكنكما التدرّب دون تسجيل.'],

  // Speaking: review
  ['Rückblick', 'Review', 'المراجعة'],
  ['Gleiches Thema noch einmal', 'Same topic again', 'الموضوع نفسه مرة أخرى'],
  ['Ihr habt keine Redezeit gemessen.', 'You did not measure any speaking time.', 'لم يتم قياس وقت التحدث.'],
  ['Person A {n} Prozent, Person B {n} Prozent', 'Person A {1} percent, person B {2} percent', 'الشخص A {1} بالمئة، الشخص B {2} بالمئة'],
  ['Person {} hat deutlich weniger gesprochen. Stellt euch beim nächsten Mal mehr Fragen.', 'Person {1} spoke much less. Ask each other more questions next time.', 'الشخص {1} تحدث أقل بكثير. في المرة القادمة ليطرح كل منكما أسئلة أكثر.'],
  ['Für diesen Teil gibt es keinen Text, den ich auswerten kann.', 'There is no text I can evaluate for this part.', 'لا يوجد نص يمكن تقييمه لهذا الجزء.'],
  ['Wörter von dir', 'Your words', 'عدد كلماتك'],
  ['Anteil am Gespräch', 'Share of the talk', 'حصتك من المحادثة'],
  ['Rückfragen', 'Questions asked', 'الأسئلة التي طرحتها'],
  ['Verschiedene Konnektoren', 'Different connectors', 'أدوات ربط مختلفة'],
  ['Deine Sprechzeit', 'Your speaking time', 'مدة تحدثك'],
  ['Konnektoren: {}', 'Connectors: {1}', 'أدوات الربط: {1}'],
  ['Das kam noch nicht vor', 'Not used yet', 'لم يُستخدم بعد'],
  ['Gespräch nachlesen', 'Read the conversation', 'قراءة المحادثة'],
  ['Rückmeldung wird geschrieben. Das kann eine halbe Minute dauern.', 'Writing feedback. This can take half a minute.', 'جارٍ كتابة الملاحظات. قد يستغرق ذلك نصف دقيقة.'],
  ['Rückmeldung der KI', 'AI feedback', 'ملاحظات الذكاء الاصطناعي'],
  ['Ausdrucksfähigkeit', 'Expression', 'القدرة على التعبير'],
  ['Aufgabenbewältigung', 'Task completion', 'إنجاز المهمة'],
  ['Formale Richtigkeit', 'Accuracy', 'الصحة اللغوية'],
  ['Das war gut', 'What went well', 'ما كان جيدًا'],
  ['Korrekturen', 'Corrections', 'التصحيحات'],
  ['Das hat gefehlt', 'What was missing', 'ما كان ناقصًا'],
  ['Sätze fürs nächste Mal', 'Sentences for next time', 'جمل للمرة القادمة'],
  ['Das ist eine Einschätzung der KI und keine telc-Bewertung. Die Aussprache kann sie nicht beurteilen.', 'This is an AI estimate, not a telc grade. It cannot judge pronunciation.', 'هذا تقدير من الذكاء الاصطناعي وليس تقييم telc. ولا يمكنه تقييم النطق.'],
  ['Prüft euch gegenseitig', 'Check each other', 'قيّما بعضكما'],
  ['Prüf dich selbst', 'Check yourself', 'التقييم الذاتي'],
  ['Ich habe frei gesprochen und nicht abgelesen.', 'I spoke freely and did not read out.', 'تحدثت بحرية ولم أقرأ من الورقة.'],
  ['Ich habe etwa anderthalb Minuten erzählt.', 'I talked for about a minute and a half.', 'تحدثت لمدة دقيقة ونصف تقريبًا.'],
  ['Ich habe die Fragen ausführlich beantwortet.', 'I answered the questions in detail.', 'أجبت عن الأسئلة بالتفصيل.'],
  ['Ich habe selbst passende Fragen gestellt.', 'I asked suitable questions myself.', 'طرحت أسئلة مناسبة.'],
  ['Ich habe gesagt, worum es im Text geht.', 'I said what the text is about.', 'ذكرت موضوع النص.'],
  ['Ich bin auf die Argumente der anderen Person eingegangen.', 'I responded to the other person’s arguments.', 'رددت على حجج الشخص الآخر.'],
  ['Ich habe auch einmal widersprochen.', 'I also disagreed at least once.', 'اعترضت مرة واحدة على الأقل.'],
  ['Ich habe von einer eigenen Erfahrung erzählt.', 'I talked about an experience of my own.', 'تحدثت عن تجربة شخصية.'],
  ['Wir haben eine gemeinsame Lösung gesucht.', 'We looked for a solution together.', 'بحثنا عن حل مشترك.'],
  ['Ich habe eigene Vorschläge gemacht.', 'I made suggestions of my own.', 'قدّمت اقتراحات خاصة بي.'],
  ['Ich habe auf jeden Vorschlag reagiert.', 'I reacted to every suggestion.', 'رددت على كل اقتراح.'],
  ['Wir haben alle Punkte geklärt.', 'We settled every point.', 'وضّحنا كل النقاط.'],
  ['Wir haben den Plan am Ende zusammengefasst.', 'We summed up the plan at the end.', 'لخّصنا الخطة في النهاية.'],
  ['Argumente und Beispieldialog', 'Arguments and sample dialogue', 'الحجج وحوار نموذجي'],
  ['Mögliche Lösung', 'Possible solution', 'حل ممكن'],
  ['Beispieldialog', 'Sample dialogue', 'حوار نموذجي'],

  // Speaking: phrases, settings, errors
  ['Lern lieber wenige Sätze sicher als viele halb. Tipp auf einen Satz, um ihn zu hören.', 'Better to know a few sentences well than many by half. Tap a sentence to hear it.', 'إتقان القليل من الجمل أفضل من حفظ الكثير بشكل ناقص. اضغط على جملة للاستماع إليها.'],
  ['Sprache der App', 'App language', 'لغة التطبيق'],
  ['Übersetzung der Redemittel', 'Translation of the phrases', 'ترجمة العبارات'],
  ['Keine, nur Deutsch', 'None, German only', 'بدون، الألمانية فقط'],
  ['Wie das Gerät', 'Same as device', 'مثل الجهاز'],
  ['Stimme des Partners', 'Partner’s voice', 'صوت الشريك'],
  ['Standard', 'Default', 'افتراضي'],
  ['Auf diesem Gerät habe ich keine deutsche Stimme gefunden.', 'No German voice was found on this device.', 'لم يتم العثور على صوت ألماني على هذا الجهاز.'],
  ['Langsam', 'Slow', 'بطيء'],
  ['Schnell', 'Fast', 'سريع'],
  ['Partner laut vorlesen', 'Read the partner aloud', 'قراءة كلام الشريك بصوت عالٍ'],
  ['Zugangscode für den KI-Partner', 'Access code for the AI partner', 'رمز الدخول لشريك الذكاء الاصطناعي'],
  ['Den Code bekommst du von der Person, die dir die App geschickt hat.', 'You get the code from the person who sent you the app.', 'تحصل على الرمز من الشخص الذي أرسل إليك التطبيق.'],
  ['Der KI-Partner ist auf diesem Server nicht eingerichtet.', 'The AI partner is not set up on this server.', 'شريك الذكاء الاصطناعي غير مُعدّ على هذا الخادم.'],
  ['Die Spracherkennung kommt von deinem Browser. Je nach Browser wird dein Ton dafür an dessen Anbieter geschickt.', 'Speech recognition comes from your browser. Depending on the browser, your audio is sent to its provider.', 'التعرّف على الكلام يأتي من المتصفح. وقد يُرسل صوتك إلى الشركة المزوّدة له حسب نوع المتصفح.'],
  ['Dieser Browser hat keine Spracherkennung. In Chrome auf Android funktioniert sie.', 'This browser has no speech recognition. It works in Chrome on Android.', 'هذا المتصفح لا يدعم التعرّف على الكلام. لكنه يعمل في Chrome على Android.'],
  ['Die App konnte nicht laden', 'The app could not load', 'تعذّر تحميل التطبيق'],
  ['Prüf deine Internetverbindung und versuch es noch einmal.', 'Check your internet connection and try again.', 'تحقّق من اتصال الإنترنت وحاول مجددًا.'],
  ['Neu laden', 'Reload', 'إعادة التحميل'],
  ['Keine Verbindung zum Server.', 'No connection to the server.', 'لا يوجد اتصال بالخادم.'],
  ['Der KI-Partner antwortet gerade nicht.', 'The AI partner is not responding right now.', 'شريك الذكاء الاصطناعي لا يستجيب حاليًا.'],
  ['Der KI-Partner ist nicht eingerichtet.', 'The AI partner is not set up.', 'شريك الذكاء الاصطناعي غير مُعدّ.'],
  ['Der Zugangscode stimmt nicht.', 'The access code is wrong.', 'رمز الدخول غير صحيح.'],
  ['Gerade sind zu viele Anfragen unterwegs. Versuch es in einer Minute noch einmal.', 'Too many requests right now. Try again in a minute.', 'هناك طلبات كثيرة حاليًا. حاول مجددًا بعد دقيقة.'],
  ['Du hast noch nichts gesagt.', 'You have not said anything yet.', 'لم تقل شيئًا بعد.'],
  ['Das Gespräch ist zu lang.', 'The conversation is too long.', 'المحادثة طويلة جدًا.'],
];

{
  const { lang } = UI;
  const column = { en: 1, ar: 2 }[lang];
  const exact = new Map();
  const patterns = [];
  if (column) {
    for (const entry of TEXTS) {
      if (!/\{n?\}/.test(entry[0])) { exact.set(entry[0], entry[column]); continue; }
      const source = entry[0].split(/(\{n?\})/).map((part) => (part === '{n}' ? '(\\d+)' : part === '{}' ? '(.+?)' : part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))).join('');
      patterns.push([new RegExp(`^${source}$`), entry[column]]);
    }
  }
  // German names inside an Arabic sentence keep their own direction.
  const isolate = (text) => (lang === 'ar' && /[a-z]/i.test(text) && !text.includes('\u2068') ? `\u2068${text}\u2069` : text);

  UI.t = (german) => {
    const text = String(german);
    if (!column || !/[a-zäöü]/i.test(text)) return text;
    const key = text.trim().replace(/\s+/g, ' ');
    let found = exact.get(key);
    if (found === undefined) {
      for (const [pattern, translation] of patterns) {
        const match = key.match(pattern);
        if (match) { found = translation.replace(/\{(\d)\}/g, (_, i) => exact.get(match[i]) ?? isolate(match[i])); break; }
      }
    }
    return found === undefined ? text : text.match(/^\s*/)[0] + found + text.match(/\s*$/)[0];
  };

  // Everything the page shows passes through here before it is painted, so the code can go on writing German.
  if (column) {
    const ATTRIBUTES = ['aria-label', 'title', 'placeholder'];
    const isContent = (el) => { const marked = el?.closest('[lang], [contenteditable=true], script, style'); return Boolean(marked) && marked !== document.documentElement && marked.lang !== lang; };
    const translateText = (node) => {
      if (isContent(node.parentElement)) return;
      const next = UI.t(node.data);
      if (next === node.data) return;
      const option = node.parentElement?.closest('option');
      if (option && !option.hasAttribute('value')) option.value = option.text; // the stored value stays German
      node.data = next;
    };
    const translateAttribute = (el, name) => {
      const value = el.getAttribute(name);
      if (!value || isContent(el)) return;
      const next = UI.t(value);
      if (next !== value) el.setAttribute(name, next);
    };
    const translate = (node) => {
      if (node.nodeType === Node.TEXT_NODE) return translateText(node);
      if (node.nodeType !== Node.ELEMENT_NODE) return;
      const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) translateText(walker.currentNode);
      for (const el of [node, ...node.querySelectorAll('[aria-label], [title], [placeholder]')]) ATTRIBUTES.forEach((name) => translateAttribute(el, name));
      for (const group of node.querySelectorAll('optgroup')) group.label = UI.t(group.label);
    };
    new MutationObserver((changes) => {
      for (const change of changes) {
        if (change.type === 'childList') change.addedNodes.forEach(translate);
        else if (change.type === 'characterData') translateText(change.target);
        else translateAttribute(change.target, change.attributeName);
      }
    }).observe(document, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRIBUTES });
    translate(document.documentElement); // the title stands before this script
    for (const name of ['alert', 'confirm', 'prompt']) {
      const show = window[name].bind(window);
      window[name] = (message, ...rest) => show(UI.t(message), ...rest);
    }
  }
}
