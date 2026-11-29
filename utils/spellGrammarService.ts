// utils/spellGrammarService.ts

import { JSONDocumentModel } from './documentModel';
import { globalEventBus } from './eventBus';

export interface TextDiagnostic {
  id: string;
  type: 'spelling' | 'grammar' | 'style';
  message: string;
  word: string;
  index: number;
  length: number;
  suggestions: string[];
  blockId?: string;
}

const COMMON_MISSPELLINGS: Record<string, string[]> = {
  teh: ['the'],
  recieve: ['receive'],
  recieved: ['received'],
  seperate: ['separate'],
  definately: ['definitely'],
  occured: ['occurred'],
  untill: ['until'],
  wich: ['which'],
  becuase: ['because'],
  accomodate: ['accommodate'],
  enviroment: ['environment'],
  goverment: ['government'],
  independant: ['independent'],
  managment: ['management'],
  neccessary: ['necessary'],
  publically: ['publicly'],
  refered: ['referred'],
  sucessful: ['successful'],
  succesful: ['successful'],
  succes: ['success'],
  tommorrow: ['tomorrow'],
  writting: ['writing'],
  documnet: ['document'],
  analize: ['analyze'],
  calender: ['calendar'],
  commitee: ['committee'],
  existance: ['existence'],
  futhermore: ['furthermore'],
  grammer: ['grammar'],
  hieght: ['height'],
  knowlege: ['knowledge'],
  maintainance: ['maintenance'],
  mispell: ['misspell'],
  noticable: ['noticeable'],
  persistant: ['persistent'],
  posession: ['possession'],
  priviledge: ['privilege'],
  realy: ['really'],
  rythm: ['rhythm'],
  speach: ['speech'],
  threshhold: ['threshold'],
  truely: ['truly'],
  wierd: ['weird'],
  wether: ['whether'],
  alot: ['a lot'],
  thier: ['their'],
  freind: ['friend'],
  beleive: ['believe'],
  acheive: ['achieve'],
};

const CORE_WORDS = (
  'a about above across act action active actual add addition address adjust admin advance after again against age agree agreement ahead aid aim air all allow almost alone along already also although always am among amount an analysis analyze and angle another answer any anyone anything appear apply approach approve accessibility architecture area argue arm around arrange arrive art article as ask aspect assess assist assume at attack attempt attend attention attitude attract audience author authority auto available average avoid award aware away ' +
  'back bad balance ball band bank bar base basic basis be bear beat beautiful became because become been before begin beginning behavior behind being believe belong below benefit beside best better between beyond big bill billion bit black block blood blue board boat body book born both bottom box boy brain branch brand break bridge brief bright bring broad broke broken brother brought brown budget build building built bullet burden bureau burn business busy but buy by ' +
  'call calm came camera camp campaign can cancel candidate capable capital captain car card care career careful carry case cash cast cat catch category cause cell center central century certain certainly chain chair challenge chance change channel chapter character charge chart check chemical chief child children choice choose chose chosen church circle citizen city civil claim class classic clean clear clearly client climate climb clock close closely closer cloud club coach coast code cold collapse collect collection college color column combine come comfort command comment commercial commission commit commitment committee common communicate communication community company compare comparison compete competition complete completely complex component compute computer concept concern conclude condition conduct conference confidence confirm conflict connect connection consider consist consistent constant construct consumer contact contain content context continue contract contrast contribute control convert convince cook cool copy core corner corporate correct cost could council count counter country couple course court cover create creation creative credit crew crime crisis criteria critical crop cross crowd crucial culture cup current currently custom customer cut cycle ' +
  'daily damage dance danger dark data database date daughter day dead deal dealer dear death debate debt decade decide decision declare decline decrease deep deeply defeat defend defense deficit define definitely degree delay delete deliver demand democracy demonstrate deny department depend dependent depict deposit depth describe description desert deserve design designer desire desk despite destroy detail detailed detect determine develop development device devote dialogue die diet differ difference different difficult difficulty dig digital dimension dinner direct direction directly director dirt disagree disappear disaster discipline discover discovery discuss discussion disease dish disk dismiss display distance distinct distribute distribution district divide division do doctor document does dog dollar domain domestic dominant dominate door double doubt down draft drag drama draw drawer dream dress drink drive driver drop drug dry due during dust duty ' +
  'each eager ear early earn earth ease easily east eastern easy eat economic economics economy edge edit edition editor educate education effect effective effectively efficiency efficient effort egg eight either elaborate elder elect election electric electricity electronic element eliminate else elsewhere email embrace emerge emergency emission emotion emotional emphasis emphasize employ employee employer employment empty enable encounter encourage end enemy energy enforce engage engine engineer engineering enhance enjoy enormous enough ensure enter enterprise entertain entertainment entire entirely entrance entry environment environmental equal equally equation equip equipment equivalent era error escape especially essay essential essentially establish establishment estate estimate etc ethic ethical evaluate evaluation even evening event eventually ever every everybody everyday everyone everything everywhere evidence evident evil exact exactly exam examine example exceed excellent except exception exchange excite excitement exclude excuse execute executive exercise exhibit exist existence existing expand expansion expect expectation expense expensive experience experiment expert explain explanation explode explore explosion export expose express expression extend extension extensive extent external extra extraordinary extreme extremely eye ' +
  'fabric face facility fact factor factory fail failure fair fairly faith fall false familiar family famous fan fancy far farm farmer fashion fast fat fate father fault favor favorite fear feature federal fee feed feel feeling fellow female fence festival few fiber fiction field fifteen fifth fifty fight figure file fill film final finally finance financial find finding fine finger finish fire firm first fiscal fish fit five fix flag flame flat flavor flee flesh flight float floor flow flower fly focus fold folk follow following food foot football for force foreign forest forever forget form formal format formation former formula forth fortune forward found foundation founder four fourth frame framework free freedom freeze french frequent frequently fresh friend friendly friendship from front fruit frustrate fuel full fully fun function fund fundamental funding funeral funny furniture furthermore future ' +
  'gain galaxy gallery game gang gap garage garden gas gate gather gauge gaze gear gender gene general generally generate generation generous genius gentle gentleman genuine gesture get ghost giant gift girl give given glad glance glass global globe go goal god gold golden golf good govern government governor grab grace grade gradual gradually graduate grain grand grant grass grateful grave great greatly green greet grid grocery ground group grow growth guarantee guard guess guest guide guideline guilt guilty gun guy ' +
  'habit habitat hair half hall hand handle hang happen happily happy hard hardly harm hat hate have he head headline headquarters heal health healthy hear hearing heart heat heaven heavily heavy heel height helicopter hell hello help helpful hence her herb here heritage hero herself hey hi hide high highlight highly highway hill him himself hip hire his historian historic historical history hit hold hole holiday holy home homeless honest honey honor hook hope horizon horror horse hospital host hot hotel hour house household housing how however huge human humor hundred hung hungry hunt hurry hurt husband hypothesis ' +
  'i ice icon idea ideal identify identity ie if ignore ill illegal illness illustrate image imagination imagine immediate immediately immigrant immigration impact implement implementation implication imply importance important impose impossible impress impression improve improvement in incentive incident include including income incorporate increase increased increasing increasingly incredible indeed independence independent index indian indicate indication individual industrial industry infant infection inflation influence inform information ingredient initial initially initiative injure injury inner innocent input inquiry inside insight insist inspire install instance instant instead instinct institution institutional instruction instructor instrument insurance intellectual intelligence intend intense intensity intention interact interaction interest interested interesting internal international internet interpret interpretation interval intervention interview into introduce introduction invade invasion invest investigate investigation investment investor invite involve involved involvement iron island issue it item its itself ' +
  'jacket jail jam jar jaw jazz jeans jet job join joint joke journal journalist journey joy judge judgment juice jump junior jury just justice justify keep key kick kid kill killer kind king kingdom kiss kitchen knee knife knock know knowledge known ' +
  'label labor laboratory lack ladder lady lake lamp land landscape lane language lap large largely last late later latest latter laugh launch law lawn lawsuit lawyer lay layer lead leader leadership leading leaf league lean learn learning least leather leave lecture left leg legacy legal legend legislation legitimate lemon length less lesson let letter level liberal library license lid lie life lifestyle lift light like likely limit limitation limited line link lion lip liquid list listen listener literally literary literature little live living load loan local locate location lock log logic logical lonely long look loop loose lose loss lost lot lots loud love lovely lover low lower luck lucky lunch lung ' +
  'machine mad magazine magic mail main mainly maintain maintenance major majority make maker makeup male mall man manage management manager manner manufacturer manufacturing many map margin mark market marketing marriage married marry mask mass massive master match mate material math matrix matter maximum may maybe mayor me meal mean meaning meaningful meanwhile measure measurement meat mechanism media medical medication medicine medium meet meeting member membership memory mental mention menu mere merely mess message metal meter method metric middle might military milk million mind mine mineral minimal minimize minimum minister minor minority minute miracle mirror miss missile missing mission mistake mix mixture mode model moderate modern modest modify module mom moment money monitor month mood moon moral more moreover morning mortgage most mostly mother motion motivate motivation motor mount mountain mouse mouth move movement movie mr mrs ms much multiple murder muscle museum music musical musician must mutual my myself mystery myth ' +
  'nail naked name narrative narrow nation national native natural naturally nature near nearby nearly neat necessary neck need negative negotiate negotiation neighbor neighborhood neither nerve nervous net network never nevertheless new newly news newspaper next nice night nine no nobody nod noise nominate nomination none nonetheless noon nor norm normal normally north northern nose not note nothing notice notify notion novel now nowhere nuclear number numerous nurse nut ' +
  'object objective obligation observe observer obtain obvious obviously occasion occasional occasionally occupy occur ocean odd odds of off offend offense offensive offer office officer official often oh oil ok okay old olive olympic on once one ongoing onion online only onto open opening operate operating operation operator opinion opponent opportunity oppose opposite opposition opt option or orange orbit order ordinary organ organic organization organize orientation origin original originally other others otherwise ought our ourselves out outcome outdoor outer outlet outline output outside outstanding oven over overall overcome overlook owe own owner ownership ' +
  'pace pack package page pain painful paint painter painting pair pale palm pan panel panic pant paper parade paragraph parallel parent park parking part participant participate participation particular particularly partly partner partnership party pass passage passenger passion past pat patch path patient pattern pause pay payment pc peace peak peer pen penalty pencil people pepper per perceive percentage perception perfect perfectly perform performance perhaps period permanent permission permit person personal personality personally perspective persuade pet phase phenomenon philosophy phone photo photograph photographer phrase physical physically physics piano pick picture pie piece pig pile pill pilot pin pine pink pioneer pipe pitch pizza place plain plan plane planet planning plant plastic plate platform play player please pleasure plenty plot plus pocket poem poet poetry point poke pole police policy polish polite political politically politician politics poll pollution pond pool poor pop popular population porch port portion portrait portray pose position positive possess possibility possible possibly post pot potato potential potentially pound pour poverty powder power powerful practical practice pray prayer precise precisely predict prefer preference pregnant premise preparation prepare prescription presence present presentation preserve president presidential press pressure pretend pretty prevent previous previously price pride priest primarily primary prime principal principle print prior priority prison prisoner privacy private probably problem procedure proceed process produce producer product production profession professional professor profile profit program progress project prominent promise promote prompt proof proper properly property proportion proposal propose proposed prosecutor prospect protect protection protein protest proud prove provide provider province provision psychological psychologist psychology public publication publicly publish publisher pull pulse pump punch punish purchase pure purpose pursue push put puzzle ' +
  'qualify quality quantity quarter quarterback question quick quickly quiet quietly quit quite quote ' +
  'race racial radical radio rail rain raise range rank rapid rapidly rare rarely rat rate rather rating ratio raw reach react reaction read reader reading ready real reality realize really reason reasonable rebuild recall receive recent recently recipe recognition recognize recommend recommendation record recording recover recovery recruit red reduce reduction refer reference reflect reflection reform refrigerator refuse regard regarding regime region regional register regular regularly regulate regulation reinforce reject relate relation relationship relative relatively relax release relevant relief religion religious rely remain remaining remark remarkable remember remind remote remove render repair repeat repeatedly replace reply report reporter represent representation representative republic republican request require requirement research researcher resemble reservation reserve resident resist resistance resolution resolve resort resource respect respond response responsibility responsible rest restaurant restore restrict restriction result resume retail retain retire retirement return reveal revenue review revolution reward rhetoric rhythm rice rich rid ride rider ridge rifle right ring riot rise risk ritual river road robot rock rocket role roll roman romantic roof room root rope rose rough roughly round route routine row royal rub rubber ruin rule run running rural rush russian ' +
  'sacred sad sadly safe safety sake salad salary sale sales salt same sample sanction sand sandwich satellite satisfaction satisfy sauce save saving say scale scan scandal scare scared scary scenario scene schedule scheme scholar scholarship school science scientific scientist scope score scream screen script sea seal search season seat second secondary secret secretary section sector secure security see seed seek seem segment seize select selection self sell senate senator send senior sense sensitive sentence separate sequence series serious seriously servant serve service session set setting settle settlement seven several severe sex sexual shade shadow shake shall shallow shape share sharp she sheet shelf shell shelter shift shine ship shirt shit shock shoe shoot shooting shop shopping shore short shortly shot should shoulder shout show shower shrink shrug shut shy sick side sigh sight sign signal signature significance significant significantly silence silent silk silly silver similar similarly simple simply sin since sing singer single sink sir sister sit site situation six size ski skill skin sky slam slap slave sleep slice slide slight slightly slip slow slowly small smart smell smile smoke smooth snap snow so soap soccer social society sock soft software soil solar soldier sole solely solid solution solve some somebody somehow someone something sometimes somewhat somewhere son song soon sophisticated sorry sort soul sound soup source south southern soviet space span spanish spare speak speaker special specialist species specific specifically speech speed spend spending sphere spill spin spirit spiritual split spoke spokesman sponsor sport spot spread spring spy square squeeze stability stable stack staff stage stair stake stand standard standing star stare start state statement station statistics status stay steady steal steam steel steep steer stem step stick stiff still stimulate stimulus stock stomach stone stop storage store storm story stove straight strain strange stranger strategic strategy stream street strength strengthen stress stretch strike string strip stroke strong strongly structure struggle student studio study stuff stumble stupid style subject submit subsequent substance substantial succeed success successful successfully such sudden suddenly sue suffer sufficient sugar suggest suggestion suicide suit suitable suite summer summit sun super supply support supporter suppose supposed supreme sure surely surface surgeon surgery surprise surprised surprising surprisingly surround survey survival survive survivor suspect sustain swear sweep sweet swim swing switch symbol symptom system ' +
  'table tablespoon tactic tail take tale talent talk tall tank tap tape target task taste tax taxpayer tea teach teacher teaching team tear teaspoon technical technique technology teen teenager telephone telescope television tell temperature temporary ten tend tendency tennis tent term terms terrible territory terror terrorism terrorist test testify testimony text than thank thanks that the theater their them theme themselves then theory therapy there therefore these they thick thin thing think thinking third thirty this those though thought thousand threat threaten three throat through throughout throw thrust thumb thus ticket tide tie tight tile till timber time tiny tip tiptoe tire tired tissue title to tobacco today toe together toilet token told tolerate toll tomato tomorrow ton tone tongue tonight too tool tooth top topic toss total totally touch tough tour tourist tournament toward towards tower town toy trace track trade tradition traditional traffic tragedy trail train training transfer transform transformation transition translate translation transmission transmit transport trap trash travel tray treat treatment treaty tree tremendous trend trial tribe trick trigger trim trip troop tropical trouble truck true truly trust truth try tube tuck Tuesday tumor tune tunnel turn twelve twenty twice twin two type typical typically ' +
  'ugly ultimate ultimately unable uncle under undergo understand understanding unfortunately uniform union unique unit unite united universal universe university unknown unless unlike unlikely until unusual up update upgrade upon upper urban urge us use used useful user usual usually utility utilize ' +
  'vacation vaccine vacuum valid valley valuable value van vanish variable variation variety various vary vast vegetable vehicle vendor venture version versus very vessel veteran via victim victory video view viewer village violate violation violence violent virtual virtually virtue virus visible vision visit visitor visual vital vitamin voice volume voluntary vote voter vs vulnerable ' +
  'wage wait wake walk wall wander want war warm warn warning wash waste watch water wave way we weak weakness wealth wealthy weapon wear weather wedding week weekend weekly weigh weight welcome welfare well west western wet whale what whatever wheat wheel when whenever where whereas wherever whether which while whisper white who whoever whole whom whose why wide widely widespread wife wild will willing win wind window wine wing winner winter wipe wire wisdom wise wish with withdraw within without witness woman women wonder wonderful wood wooden word work worker working workshop world worried worry worth worthy would wound wrap write writer writing written wrong ' +
  'yard yeah year yellow yes yesterday yet yield you young your yours yourself youth zone'
).split(/\s+/);

export class SpellGrammarService {
  private dictionary = new Set<string>(CORE_WORDS);

  private grammarRules = [
    {
      pattern: /\b(a)\s+(apple|orange|egg|hour|honest|element|index|image|equation|endnote|anchor|item|office|issue)\b/i,
      message: 'Use "an" before words starting with a vowel sound.',
      type: 'grammar' as const,
      replace: 'an $2'
    },
    {
      pattern: /\b(an)\s+(user|university|one|heading|paragraph|table|style|custom|document|chart|unit)\b/i,
      message: 'Use "a" before words starting with a consonant sound.',
      type: 'grammar' as const,
      replace: 'a $2'
    },
    {
      pattern: /\b(there)\s+(is)\s+(many|several|multiple|two|three|four|five|some)\b/i,
      message: 'Agreement error: "there are" should be used with plural quantifiers.',
      type: 'grammar' as const,
      replace: 'there are $3'
    },
    {
      pattern: /\b([A-Za-z]{2,})\s+\1\b/i,
      message: 'Repeated word detected.',
      type: 'style' as const,
      replace: '$1'
    }
  ];

  private isWordKnown(lower: string): boolean {
    if (COMMON_MISSPELLINGS[lower]) return false;
    if (this.dictionary.has(lower)) return true;
    // Basic English inflection stripping so legitimate plurals/past/gerunds pass cleanly
    const stripped = [
      lower.endsWith('s') ? lower.slice(0, -1) : '',
      lower.endsWith('es') ? lower.slice(0, -2) : '',
      lower.endsWith('ies') ? lower.slice(0, -3) + 'y' : '',
      lower.endsWith('ed') ? lower.slice(0, -2) : '',
      lower.endsWith('ed') ? lower.slice(0, -1) : '',
      lower.endsWith('ing') ? lower.slice(0, -3) : '',
      lower.endsWith('ing') ? lower.slice(0, -3) + 'e' : '',
      lower.endsWith('ly') ? lower.slice(0, -2) : '',
    ];
    return stripped.some((stem) => stem.length >= 2 && this.dictionary.has(stem));
  }

  public runDiagnostics(doc: JSONDocumentModel): TextDiagnostic[] {
    const diagnostics: TextDiagnostic[] = [];
    let counter = 0;

    doc.pages.forEach(page => {
      page.sections.forEach(sec => {
        sec.elements.forEach(el => {
          if (el.type === 'paragraph' || el.type === 'heading') {
            const blockId = el.id;
            const blockText = el.children
              .map(c => (c.type === 'text' ? c.text : ''))
              .join(' ')
              .trim();
            if (!blockText) return;

            // 1. Spell Checking
            const wordRegex = /\b[A-Za-z][A-Za-z']*\b/g;
            let m: RegExpExecArray | null;
            while ((m = wordRegex.exec(blockText)) !== null) {
              const w = m[0];
              // Skip ALL-CAPS acronyms and possessives root check
              if (w.length <= 2 || w === w.toUpperCase()) continue;
              const cleanWord = w.replace(/'s$/i, '').toLowerCase();
              if (!this.isWordKnown(cleanWord)) {
                const suggestions = this.getSpellingSuggestions(cleanWord);
                diagnostics.push({
                  id: `spell-${counter++}`,
                  type: 'spelling',
                  message: `Possible spelling issue: "${w}" is not in the dictionary.`,
                  word: w,
                  index: m.index,
                  length: w.length,
                  suggestions,
                  blockId
                });
              }
            }

            // 2. Grammar & Style Checking
            this.grammarRules.forEach(rule => {
              const match = blockText.match(rule.pattern);
              if (match && match.index !== undefined) {
                diagnostics.push({
                  id: `gram-${counter++}`,
                  type: rule.type,
                  message: rule.message,
                  word: match[0],
                  index: match.index,
                  length: match[0].length,
                  suggestions: [match[0].replace(rule.pattern, rule.replace)],
                  blockId
                });
              }
            });
          }
        });
      });
    });

    globalEventBus.emit('SpellCheckFinished', diagnostics);
    return diagnostics;
  }

  private levenshtein(a: string, b: string): number {
    if (Math.abs(a.length - b.length) > 3) return 99;
    const dp = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
    for (let i = 0; i <= a.length; i++) dp[i][0] = i;
    for (let j = 0; j <= b.length; j++) dp[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      }
    }
    return dp[a.length][b.length];
  }

  private getSpellingSuggestions(word: string): string[] {
    if (COMMON_MISSPELLINGS[word]) {
      return COMMON_MISSPELLINGS[word];
    }
    const candidates: { word: string; dist: number }[] = [];
    for (const item of this.dictionary) {
      if (Math.abs(item.length - word.length) <= 2 && item[0] === word[0]) {
        const dist = this.levenshtein(word, item);
        if (dist <= 2) {
          candidates.push({ word: item, dist });
        }
      }
    }
    candidates.sort((a, b) => a.dist - b.dist || a.word.localeCompare(b.word));
    return candidates.slice(0, 4).map(c => c.word);
  }

  public learnWord(word: string): void {
    this.dictionary.add(word.replace(/'s$/i, '').toLowerCase());
  }
}

export const globalSpellGrammarService = new SpellGrammarService();
