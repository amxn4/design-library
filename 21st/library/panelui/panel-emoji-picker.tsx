"use client"

import { Popover } from "@base-ui/react/popover"
import { createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ComponentProps, type KeyboardEvent, type ReactNode } from "react"
import { tv } from "tailwind-variants"

// ---- inlined from components/panelui/emoji-picker/emojis.ts ----
/**
 * The emoji a picker offers when it is not given its own: Unicode's, up to
 * Emoji 15.0, with English names and a few words to find each by. One per
 * person, without the variants by gender.
 *
 * Written as one string a category, since an object each would be four times
 * the size. A line is the emoji, its name and its words, and starts with a
 * star when it takes a skin tone.
 */

/** A name, what the dial shows for it, and its emoji, one a line. */
export const EMOJI_DATA: readonly (readonly [value: string, label: string, icon: string, lines: string])[] = [
  [
    'smileys',
    'Smileys',
    '😀',
    `😀|grinning face|smile happy joy grin smiley
😃|grinning face with big eyes|happy joy haha smile funny
😄|grinning face with smiling eyes|happy joy funny haha laugh
😁|beaming face with smiling eyes|happy smile joy kawaii eye
😆|grinning squinting face|happy joy lol satisfied haha
😅|grinning face with sweat|hot happy laugh smile relief
🤣|rolling on the floor laughing|face lol haha rofl laugh
😂|face with tears of joy|cry weep happy happytears haha
🙂|slightly smiling face|smile fine happy this
🙃|upside-down face|flipped silly smile sarcasm
🫠|melting face|hot heat disappear dissolve dread
😉|winking face|happy mischievous secret smile eye
😊|smiling face with smiling eyes|smile happy flushed crush embarrassed
😇|smiling face with halo|angel heaven innocent fairy fantasy
🥰|smiling face with hearts|love like affection valentines infatuation
😍|smiling face with heart-eyes|love like affection valentines infatuation
🤩|star-struck|face smile starry eyes grinning
😘|face blowing a kiss|love like affection valentines infatuation
😗|kissing face|love like valentines infatuation kiss
☺️|smiling face|blush massage happiness happy outlined
😚|kissing face with closed eyes|love like affection valentines infatuation
😙|kissing face with smiling eyes|affection valentines infatuation kiss eye
🥲|smiling face with tear|sad cry pretend grateful happy
😋|face savoring food|happy joy tongue smile silly
😛|face with tongue|prank childish playful mischievous smile
😜|winking face with tongue|prank childish playful mischievous smile
🤪|zany face|goofy crazy excited eye eyes
😝|squinting face with tongue|prank playful mischievous smile closed
🤑|money-mouth face|rich dollar eyes sign
🤗|smiling face with open hands|hugging smile hug hugs
🤭|face with hand over mouth|whoops shock surprise blushing covering
🫢|face with open eyes and hand over mouth|silence secret shock surprise amazement
🫣|face with peeking eye|scared frightening embarrassing shy captivated
🤫|shushing face|quiet shhh closed covering finger
🤔|thinking face|hmmm think consider chin shade
🫡|saluting face|respect salute sunny troops yes
🤐|zipper-mouth face|sealed secret hush lips silence
🤨|face with raised eyebrow|distrust scepticism disapproval disbelief surprise
😐|neutral face|indifference meh deadpan faced mouth
😑|expressionless face|indifferent meh deadpan inexpressive mouth
😶|face without mouth|blank mouthless mute quiet silence
🫥|dotted line face|invisible lonely isolation depression depressed
😶‍🌫️|face in clouds|shower steam dream absentminded brain
😏|smirking face|smile mean prank smug sarcasm
😒|unamused face|indifference bored straight serious sarcasm
🙄|face with rolling eyes|eyeroll frustrated eye roll
😬|grimacing face|grimace teeth awkward eek nervous
😮‍💨|face exhaling|relieve relief tired sigh exhale
🤥|lying face|lie pinocchio liar long nose
🫨|shaking face|dizzy shock blurry earthquake
😌|relieved face|relaxed phew massage happiness content
😔|pensive face|sad depressed upset dejected sadface
😪|sleepy face|tired rest nap bubble side
🤤|drooling face|drool
😴|sleeping face|tired sleepy night zzz sleep
😷|face with medical mask|sick ill disease covid cold
🤒|face with thermometer|sick temperature cold fever covid
🤕|face with head-bandage|injured clumsy hurt bandaged injury
🤢|nauseated face|vomit gross green sick throw
🤮|face vomiting|sick barf ill mouth open
🤧|sneezing face|gesundheit sneeze sick allergy achoo
🥵|hot face|feverish heat red sweating overheated
🥶|cold face|blue freezing frozen frostbite icicles
🥴|woozy face|dizzy intoxicated tipsy wavy drunk
😵|face with crossed-out eyes|dizzy spent unconscious xox cross
😵‍💫|face with spiral eyes|sick ill confused nauseous nausea
🤯|exploding head|face shocked mind blown blowing
🤠|cowboy hat face|cowgirl
🥳|partying face|celebration woohoo birthday hat horn
🥸|disguised face|pretent brows glasses moustache disguise
😎|smiling face with sunglasses|cool smile summer beach sunglass
🤓|nerd face|nerdy geek dork glasses smiling
🧐|face with monocle|stuffy wealthy rich exploration inspection
😕|confused face|indifference huh weird hmmm meh
🫤|face with diagonal mouth|skeptic confuse frustrated indifferent confused
😟|worried face|concern nervous sad sadface
🙁|slightly frowning face|disappointed sad upset frown unhappy
☹️|frowning face|sad upset frown megafrown unhappy
😮|face with open mouth|surprise impressed wow whoa surprised
😯|hushed face|woo shh silence speechless stunned
😲|astonished face|xox surprised poisoned amazed gasp
😳|flushed face|blush shy flattered blushing dazed
🥺|pleading face|begging mercy cry tears sad
🥹|face holding back tears|touched gratitude cry angry proud
😦|frowning face with open mouth|what frown yawning
😧|anguished face|stunned nervous pained
😨|fearful face|scared terrified nervous fear oops
😰|anxious face with sweat|nervous blue cold mouth open
😥|sad but relieved face|phew sweat nervous disappointed eyebrow
😢|crying face|tears sad depressed upset cry
😭|loudly crying face|sobbing cry tears sad upset
😱|face screaming in fear|munch scared omg alone fearful
😖|confounded face|confused sick unwell oops mouth
😣|persevering face|sick upset oops eyes helpless
😞|disappointed face|sad upset depressed sadface
😓|downcast face with sweat|hot sad tired exercise cold
😩|weary face|tired sleepy sad frustrated upset
😫|tired face|sick whine upset frustrated distraught
🥱|yawning face|tired sleepy bored yawn
😤|face with steam from nose|gas phew proud pride triumph
😡|enraged face|pouting angry mad hate despise
😠|angry face|mad annoyed frustrated anger grumpy
🤬|face with symbols on mouth|swearing cursing cussing profanity expletive
😈|smiling face with horns|devil evil fairy fantasy happy
👿|angry face with horns|devil demon evil fairy fantasy
💀|skull|dead skeleton creepy death body
☠️|skull and crossbones|poison danger deadly scary death
💩|pile of poo|hankey shitface fail turd shit
🤡|clown face|mock
👹|ogre|monster red mask halloween scary
👺|goblin|red evil mask monster scary
👻|ghost|halloween spooky scary creature disappear
👽|alien|ufo paul weird outer space
👾|alien monster|game arcade play creature extraterrestrial
🤖|robot|computer machine bot face monster
😺|grinning cat|animal cats happy smile face
😸|grinning cat with smiling eyes|animal cats smile eye face
😹|cat with tears of joy|animal cats haha happy face
😻|smiling cat with heart-eyes|animal love like affection cats
😼|cat with wry smile|animal cats smirk face ironic
😽|kissing cat|animal cats kiss closed eye
🙀|weary cat|animal cats munch scared scream
😿|crying cat|animal tears weep sad cats
😾|pouting cat|animal cats face grumpy
🙈|see-no-evil monkey|animal nature haha blind covering
🙉|hear-no-evil monkey|animal nature covering deaf ears
🙊|speak-no-evil monkey|animal nature omg covering face
💌|love letter|email like affection envelope valentines
💘|heart with arrow|love like affection valentines cupid
💝|heart with ribbon|love valentines box chocolate chocolates
💖|sparkling heart|love like affection valentines excited
💗|growing heart|like love affection valentines pink
💓|beating heart|love like affection valentines pink
💞|revolving hearts|love like affection valentines heart
💕|two hearts|love like affection valentines heart
💟|heart decoration|love like
❣️|heart exclamation|decoration love above dot heavy
💔|broken heart|sad sorry break heartbreak breaking
❤️‍🔥|heart on fire|passionate enthusiastic burn love lust
❤️‍🩹|mending heart|broken bandage wounded bandaged healing
❤️|red heart|love like valentines black heavy
🩷|pink heart|valentines
🧡|orange heart|love like affection valentines
💛|yellow heart|love like affection valentines gold
💚|green heart|love like affection valentines nct
💙|blue heart|love like affection valentines brand
🩵|light blue heart|ice baby
💜|purple heart|love like affection valentines bts
🤎|brown heart|coffee
🖤|black heart|evil dark wicked
🩶|grey heart|silver monochrome
🤍|white heart|pure
💋|kiss mark|face lips love like affection
💯|hundred points|score perfect numbers century exam
💢|anger symbol|angry mad comic pop sign
💥|collision|bomb explode explosion blown bang
💫|dizzy|star sparkle shoot magic circle
💦|sweat droplets|water drip oops comic drops
💨|dashing away|wind air fast shoo fart
🕳️|hole|embarrassing
💬|speech balloon|bubble words message talk chatting
👁️‍🗨️|eye in speech bubble|info witness
🗨️|left speech bubble|words message talk chatting dialog
🗯️|right anger bubble|caption speech thinking mad angry
💭|thought balloon|bubble cloud speech thinking dream
💤|ZZZ|sleepy tired dream bedtime boring`,
  ],
  [
    'people',
    'People',
    '👋',
    `*👋|waving hand|wave hands gesture goodbye solong
*🤚|raised back of hand|fingers backhand body
*🖐️|hand with fingers splayed|palm body finger five raised
*✋|raised hand|fingers stop highfive palm ban
*🖖|vulcan salute|hand fingers spock star trek
*🫱|rightwards hand|palm offer right rightward
*🫲|leftwards hand|palm offer left leftward
*🫳|palm down hand|drop dismiss shoo
*🫴|palm up hand|lift offer demand beckon catch
*🫷|leftwards pushing hand|highfive pressing stop
*🫸|rightwards pushing hand|highfive pressing stop
*👌|OK hand|fingers limbs perfect okay body
*🤌|pinched fingers|size tiny small che finger
*🤏|pinching hand|tiny small size amount body
*✌️|victory hand|fingers ohyeah peace two air
*🤞|crossed fingers|good lucky body cross finger
*🫰|hand with index finger and thumb crossed|heart love money expensive snap
*🤟|love-you gesture|hand fingers body ily sign
*🤘|sign of the horns|hand fingers evil eye rock
*🤙|call me hand|hands gesture shaka body phone
*👈|backhand index pointing left|direction fingers hand body finger
*👉|backhand index pointing right|fingers hand direction body finger
*👆|backhand index pointing up|fingers hand direction body finger
*🖕|middle finger|hand fingers rude flipping bird
*👇|backhand index pointing down|fingers hand direction body finger
*☝️|index pointing up|hand fingers direction body finger
*🫵|index pointing at the viewer|you recruit point
*👍|thumbs up|thumbsup yes awesome good agree
*👎|thumbs down|thumbsdown dislike hand bad body
*✊|raised fist|fingers hand grasp body clenched
*👊|oncoming fist|angry violence hit attack hand
*🤛|left-facing fist|hand fistbump body bump leftwards
*🤜|right-facing fist|hand fistbump body bump rightwards
*👏|clapping hands|praise applause congrats yay body
*🙌|raising hands|gesture hooray yea celebration air
*🫶|heart hands|love appreciation support
*👐|open hands|fingers butterfly body hand hug
*🤲|palms up together|hands gesture cupped prayer body
*🤝|handshake|agreement shake deal hand hands
*🙏|folded hands|please hope wish namaste highfive
*✍️|writing hand|lower left ballpoint pen stationery
*💅|nail polish|care beauty manicure finger fashion
*🤳|selfie|camera phone arm hand
*💪|flexed biceps|arm flex hand summer strong
🦾|mechanical arm|accessibility body prosthetic
🦿|mechanical leg|accessibility body prosthetic
*🦵|leg|kick limb body
*🦶|foot|kick stomp body
*👂|ear|face hear sound listen body
*🦻|ear with hearing aid|accessibility body hard
*👃|nose|smell sniff body smelling sniffing
🧠|brain|smart intelligent body organ
🫀|anatomical heart|health heartbeat cardiology organ pulse
🫁|lungs|breathe breath exhalation inhalation organ
🦷|tooth|teeth dentist body
🦴|bone|skeleton body
👀|eyes|look watch stalk peek see
👁️|eye|face look see watch stare
👅|tongue|mouth playful body out taste
👄|mouth|kiss body kissing lips
🫦|biting lip|flirt sexy pain worry anxious
*👶|baby|child boy girl toddler newborn
*🧒|child|young boy gender girl inclusive
*👦|boy|man male guy teenager child
*👧|girl|female woman teenager child maiden
*🧑|person|adult female gender inclusive male
*👱|person blond hair|hairstyle blonde haired man
*👨|man|mustache father dad guy classy
*🧔|person beard|man bewhiskered bearded
*👩|woman|female girls lady adult women
*🧑‍🦰|person red hair|hairstyle adult gender haired unspecified
*🧑‍🦱|person curly hair|hairstyle adult gender haired unspecified
*🧑‍🦳|person white hair|elder old adult gender haired
*🧑‍🦲|person bald|hairless adult gender hair unspecified
*🧓|older person|human elder senior adult female
*👴|old man|human male men elder senior
*👵|old woman|human female women lady elder
*🙍|person frowning|worried frown gesture sad woman
*🙎|person pouting|upset blank face fed gesture
*🙅|person gesturing NO|decline arms deal denied face
*🙆|person gesturing OK|agree ballerina face gesture hand
*💁|person tipping hand|information attendant bellhop concierge desk
*🙋|person raising hand|question answering gesture happy one
*🧏|deaf person|accessibility ear hear
*🧏‍♂️|deaf man|accessibility male men
*🧏‍♀️|deaf woman|accessibility female women
*🙇|person bowing|respectiful apology bow boy cute
*🤦|person facepalming|disappointed disbelief exasperation face facepalm
*🤷|person shrugging|regardless doubt ignorance indifference shrug
*🧑‍⚕️|health worker|hospital dentist doctor healthcare nurse
*🧑‍🎓|student|learn education graduate pupil school
*🧑‍🏫|teacher|professor education educator instructor
*🧑‍⚖️|judge|law court justice scales
*🧑‍🌾|farmer|crops farm farming gardener rancher
*🧑‍🍳|cook|food kitchen culinary chef cooking
*🧑‍🔧|mechanic|worker technician electrician person plumber
*🧑‍🏭|factory worker|labor assembly industrial welder
*🧑‍💼|office worker|business accountant adviser analyst architect
*🧑‍🔬|scientist|chemistry biologist chemist engineer lab
*🧑‍💻|technologist|computer coder engineer laptop software
*🧑‍🎤|singer|song artist performer actor entertainer
*🧑‍🎨|artist|painting draw creativity art paint
*🧑‍✈️|pilot|fly plane airplane aviation aviator
*🧑‍🚀|astronaut|outerspace moon planets rocket space
*🧑‍🚒|firefighter|fire firetruck
*👮|police officer|cop law policeman policewoman
*🕵️|detective|human spy eye private sleuth
*💂|guard|protect british guardsman
*🥷|ninja|ninjutsu skills japanese fighter hidden
*👷|construction worker|labor build builder face hard
*🫅|person with crown|royalty power monarch noble regal
*🤴|prince|boy man male crown royal
*👸|princess|girl woman female blond crown
*👳|person wearing turban|headdress arab man muslim sikh
*👲|person with skullcap|man male boy chinese asian
*🧕|woman with headscarf|female hijab mantilla tichel
*🤵|person in tuxedo|man couple marriage wedding groom
*👰|person with veil|bride couple marriage wedding woman
*🤰|pregnant woman|baby female pregnancy women
*🫃|pregnant man|baby belly bloated full
*🫄|pregnant person|baby belly bloated full
*🤱|breast-feeding|nursing baby breastfeeding child female
*🧑‍🍼|person feeding baby|birth food bottle child infant
*👼|baby angel|heaven wings halo cherub cupid
*🎅|Santa Claus|festival man male xmas father
*🤶|Mrs. Claus|woman female xmas mother christmas
*🧑‍🎄|Mx Claus|christmas activity celebration santa
*🦸|superhero|marvel fantasy good hero heroine
*🦹|supervillain|marvel bad criminal evil fantasy
*🧙|mage|magic fantasy sorcerer sorceress witch
*🧚|fairy|wings magical fantasy oberon puck
*🧛|vampire|blood twilight dracula fantasy undead
*🧜|merperson|sea fantasy merboy mergirl mermaid
*🧜‍♂️|merman|man male triton fantasy men
*🧜‍♀️|mermaid|woman female merwoman ariel fantasy
*🧝|elf|magical ears fantasy legolas pointed
🧞|genie|magical wishes djinn djinni fantasy
🧟|zombie|dead fantasy undead walking
🧌|troll|mystical monster fairy fantasy tale
*💆|person getting massage|relax face head massaging salon
*💇|person getting haircut|hairstyle barber beauty cutting hair
*🚶|person walking|move hike pedestrian walk walker
*🧍|person standing|still stand
*🧎|person kneeling|pray respectful kneel
*🧑‍🦯|person with white cane|probing blind accessibility
*🧑‍🦼|person in motorized wheelchair|disability accessibility
*🧑‍🦽|person in manual wheelchair|disability accessibility
*🏃|person running|move exercise jogging marathon run
*💃|woman dancing|female girl fun dance dancer
*🕺|man dancing|male boy fun dancer dance
*🕴️|person in suit levitating|man business levitate hover jump
*👯|people with bunny ears|perform costume dancer dancing ear
*👯‍♂️|men with bunny ears|male boys dancer dancing ear
*👯‍♀️|women with bunny ears|female girls dancer dancing ear
*🧖|person in steamy room|relax spa hamam sauna steam
*🧗|person climbing|sport bouldering climber rock
🤺|person fencing|sports sword fencer
*🏇|horse racing|animal betting competition gambling luck
⛷️|skier|sports winter snow ski
*🏂|snowboarder|sports winter ski snow snowboard
*🏌️|person golfing|sports business ball club golf
*🏄|person surfing|sport sea surf surfer
*🚣|person rowing boat|sport move paddles rowboat vehicle
*🏊|person swimming|sport pool swim swimmer
*⛹️|person bouncing ball|sports human basketball player
*🏋️|person lifting weights|sports training exercise bodybuilder gym
*🚴|person biking|bicycle bike cyclist sport move
*🚵|person mountain biking|bicycle bike cyclist sport move
*🤸|person cartwheeling|sport gymnastic cartwheel doing gymnast
*🤼|people wrestling|sport wrestle wrestler wrestlers
*🤼‍♂️|men wrestling|sports wrestlers male man wrestle
*🤼‍♀️|women wrestling|sports wrestlers female woman wrestle
*🤽|person playing water polo|sport
*🤾|person playing handball|sport ball
*🤹|person juggling|performance balance juggle juggler multitask
*🧘|person in lotus position|meditate meditation serenity yoga
*🛀|person taking bath|clean shower bathroom bathing bathtub
*🛌|person in bed|rest accommodation hotel sleep sleeping
*👭|women holding hands|pair friendship couple love like
*👫|woman and man holding hands|pair people human love date
*👬|men holding hands|pair couple love like bromance
*💏|kiss|pair valentines love like dating
*💑|couple with heart|pair love like affection human
👨‍👦|family man, boy|home parent people human child
👨‍👧|family man, girl|home parent people human child
👩‍👦|family woman, boy|home parent people human child
👩‍👧|family woman, girl|home parent people human child
🗣️|speaking head|user person human sing say
👤|bust in silhouette|user person human shadow
👥|busts in silhouette|user person human group team
🫂|people hugging|care goodbye hello hug thanks
👪|family|home parents child mom dad
👣|footprints|feet tracking walking beach body`,
  ],
  [
    'nature',
    'Nature',
    '🌿',
    `🐵|monkey face|animal nature circus head
🐒|monkey|animal nature banana circus cheeky
🦍|gorilla|animal nature circus
🦧|orangutan|animal ape
🐶|dog face|animal friend nature woof puppy
🐕|dog|animal nature friend doge pet
🦮|guide dog|animal blind accessibility eye seeing
🐕‍🦺|service dog|blind animal accessibility assistance
🐩|poodle|dog animal 101 nature pet
🐺|wolf|animal nature wild face
🦊|fox|animal nature face
🦝|raccoon|animal nature curious face sly
🐱|cat face|animal meow nature pet kitten
🐈|cat|animal meow pet cats cat2
🐈‍⬛|black cat|superstition luck halloween pet unlucky
🦁|lion|animal nature face leo zodiac
🐯|tiger face|animal cat danger wild nature
🐅|tiger|animal nature roar bengal tiger2
🐆|leopard|animal nature african jaguar
🐴|horse face|animal brown nature head
🫎|moose|canada sweden sven cool
🫏|donkey|eeyore mule
🐎|horse|animal gamble luck equestrian galloping
🦄|unicorn|animal nature mystical face
🦓|zebra|animal nature stripes safari face
🦌|deer|animal nature horns venison buck
🦬|bison|buffalo herd wisent
🐮|cow face|beef animal nature moo milk
🐂|ox|animal cow beef bull bullock
🐃|water buffalo|animal nature cow domestic
🐄|cow|beef animal nature moo milk
🐷|pig face|animal oink nature head
🐖|pig|animal nature hog pig2 sow
🐗|boar|animal nature pig warthog wild
🐽|pig nose|animal oink face snout
🐏|ram|animal sheep nature aries male
🐑|ewe|animal nature wool shipit female
🐐|goat|animal nature capricorn zodiac
🐪|camel|animal hot desert hump arabian
🐫|two-hump camel|animal nature hot desert asian
🦙|llama|animal nature alpaca guanaco wool
🦒|giraffe|animal nature spots safari face
🐘|elephant|animal nature nose circus
🦣|mammoth|elephant tusks extinct extinction large
🦏|rhinoceros|animal nature horn rhino
🦛|hippopotamus|animal nature hippo
🐭|mouse face|animal nature cheese wedge rodent
🐁|mouse|animal nature rodent dormouse mice
🐀|rat|animal mouse rodent
🐹|hamster|animal nature face pet
🐰|rabbit face|animal nature pet spring magic
🐇|rabbit|animal nature pet magic spring
🐿️|chipmunk|animal nature rodent squirrel
🦫|beaver|animal rodent dam
🦔|hedgehog|animal nature spiny face
🦇|bat|animal nature blind vampire batman
🐻|bear|animal nature wild face teddy
🐻‍❄️|polar bear|animal arctic face white
🐨|koala|animal nature bear face marsupial
🐼|panda|animal nature face
🦥|sloth|animal lazy slow
🦦|otter|animal fishing playful
🦨|skunk|animal smelly stink
🦘|kangaroo|animal nature australia joey hop
🦡|badger|animal nature honey pester
🐾|paw prints|animal tracking footprints dog cat
🦃|turkey|animal bird thanksgiving wild
🐔|chicken|animal cluck nature bird hen
🐓|rooster|animal nature chicken bird cock
🐣|hatching chick|animal chicken egg born baby
🐤|baby chick|animal chicken bird yellow
🐥|front-facing baby chick|animal chicken bird hatched standing
🐦|bird|animal nature fly tweet spring
🐧|penguin|animal nature bird
🕊️|dove|animal bird fly peace
🦅|eagle|animal nature bird bald
🦆|duck|animal nature bird mallard
🦢|swan|animal nature bird cygnet duckling
🦉|owl|animal nature bird hoot wise
🦤|dodo|animal bird extinct extinction large
🪶|feather|bird fly flight light plumage
🦩|flamingo|animal flamboyant tropical
🦚|peacock|animal nature peahen bird ostentatious
🦜|parrot|animal nature bird pirate talk
🪽|wing|angel birds flying fly
🐦‍⬛|black bird|crow
🪿|goose|silly jemima goosebumps honk
🐸|frog|animal nature croak toad face
🐊|crocodile|animal nature reptile lizard alligator
🐢|turtle|animal slow nature tortoise terrapin
🦎|lizard|animal nature reptile gecko
🐍|snake|animal evil nature hiss python
🐲|dragon face|animal myth nature chinese green
🐉|dragon|animal myth nature chinese green
🦕|sauropod|animal nature dinosaur brachiosaurus brontosaurus
🦖|T-Rex|animal nature dinosaur tyrannosaurus extinct
🐳|spouting whale|animal nature sea ocean cute
🐋|whale|animal nature sea ocean whale2
🐬|dolphin|animal nature fish sea ocean
🦭|seal|animal creature sea lion
🐟|fish|animal food nature freshwater pisces
🐠|tropical fish|animal swim ocean beach nemo
🐡|blowfish|animal nature food sea ocean
🦈|shark|animal nature fish sea ocean
🐙|octopus|animal creature ocean sea nature
🐚|spiral shell|nature sea beach seashell
🪸|coral|ocean sea reef
🪼|jellyfish|sting tentacles
🦀|crab|animal crustacean cancer zodiac
🦞|lobster|animal nature bisque claws seafood
🦐|shrimp|animal ocean nature seafood food
🦑|squid|animal nature ocean sea food
🦪|oyster|food diving pearl
🐌|snail|slow animal shell garden slug
🦋|butterfly|animal insect nature caterpillar pretty
🐛|bug|animal insect nature worm caterpillar
🐜|ant|animal insect nature bug
🐝|honeybee|animal insect nature bug spring
🪲|beetle|insect bug
🐞|lady beetle|animal insect nature ladybug bug
🦗|cricket|animal chirp grasshopper insect orthoptera
🪳|cockroach|insect pests pest roach
🕷️|spider|animal arachnid insect
🕸️|spider web|animal insect arachnid silk cobweb
🦂|scorpion|animal arachnid scorpio scorpius zodiac
🦟|mosquito|animal nature insect malaria disease
🪰|fly|insect disease maggot pest rotting
🪱|worm|animal annelid earthworm parasite
🦠|microbe|amoeba bacteria germs virus covid
💐|bouquet|flowers nature spring flower plant
🌸|cherry blossom|nature plant spring flower pink
💮|white flower|japanese spring blossom cherry doily
🪷|lotus|flower calm meditation buddhism hinduism
🏵️|rosette|flower decoration military plant
🌹|rose|flowers valentines love spring flower
🥀|wilted flower|plant nature rose dead drooping
🌺|hibiscus|plant vegetable flowers beach flower
🌻|sunflower|nature plant fall flower sun
🌼|blossom|nature flowers yellow daisy flower
🌷|tulip|flowers plant nature summer spring
🪻|hyacinth|flower lavender
🌱|seedling|plant nature grass lawn spring
🪴|potted plant|greenery house boring grow houseplant
🌲|evergreen tree|plant nature fir pine wood
🌳|deciduous tree|plant nature rounded shedding wood
🌴|palm tree|plant vegetable nature summer beach
🌵|cactus|vegetable plant nature desert
🌾|sheaf of rice|nature plant crop ear farming
🌿|herb|vegetable plant medicine weed grass
☘️|shamrock|vegetable plant nature irish clover
🍀|four leaf clover|vegetable plant nature lucky irish
🍁|maple leaf|nature plant vegetable fall canada
🍂|fallen leaf|nature plant vegetable leaves autumn
🍃|leaf fluttering in wind|nature plant tree vegetable grass
🪹|empty nest|bird nesting
🪺|nest with eggs|bird nesting
🍄|mushroom|plant vegetable fungus shroom toadstool`,
  ],
  [
    'food',
    'Food',
    '🍊',
    `🍇|grapes|fruit food wine grape plant
🍈|melon|fruit nature food cantaloupe honeydew
🍉|watermelon|fruit food picnic summer plant
🍊|tangerine|food fruit nature orange mandarin
🍋|lemon|fruit nature citrus lemonade plant
🍌|banana|fruit food monkey plant plantain
🍍|pineapple|fruit nature food plant
🥭|mango|fruit food tropical
🍎|red apple|fruit mac school delicious plant
🍏|green apple|fruit nature delicious golden granny
🍐|pear|fruit nature food plant
🍑|peach|fruit nature food bottom butt
🍒|cherries|food fruit berries cherry plant
🍓|strawberry|fruit food nature berry plant
🫐|blueberries|fruit berry bilberry blue blueberry
🥝|kiwi fruit|food chinese gooseberry kiwifruit
🍅|tomato|fruit vegetable nature food plant
🫒|olive|fruit food olives
🥥|coconut|fruit nature food palm cocoanut
🥑|avocado|fruit food
🍆|eggplant|vegetable nature food aubergine phallic
🥔|potato|food tuber vegatable starch baked
🥕|carrot|vegetable food orange
🌽|ear of corn|food vegetable plant cob maize
🌶️|hot pepper|food spicy chilli chili plant
🫑|bell pepper|fruit plant capsicum vegetable
🥒|cucumber|fruit food pickle gherkin vegetable
🥬|leafy green|food vegetable plant bok choy
🥦|broccoli|fruit food vegetable cabbage wild
🧄|garlic|food spice cook flavoring plant
🧅|onion|cook food spice flavoring plant
🥜|peanuts|food nut nuts peanut vegetable
🫘|beans|food kidney legume
🌰|chestnut|food squirrel acorn nut plant
🫚|ginger root|spice yellow cooking gingerbread
🫛|pea pod|cozy green
🍞|bread|food wheat breakfast toast loaf
🥐|croissant|food bread french breakfast crescent
🥖|baguette bread|food french france bakery
🫓|flatbread|flour food bakery arepa bread
🥨|pretzel|food bread twisted germany bakery
🥯|bagel|food bread bakery schmear jewish
🥞|pancakes|food breakfast flapjacks hotcakes brunch
🧇|waffle|food breakfast brunch indecisive iron
🧀|cheese wedge|food chadder swiss
🍖|meat on bone|good food drumstick barbecue bbq
🍗|poultry leg|food meat drumstick bird chicken
🥩|cut of meat|food cow chop lambchop porkchop
🥓|bacon|food breakfast pork pig meat
🍔|hamburger|meat fast food beef cheeseburger
🍟|french fries|chips snack fast food potato
🍕|pizza|food party italy cheese pepperoni
🌭|hot dog|food frankfurter america hotdog redhot
🥪|sandwich|food lunch bread toast bakery
🌮|taco|food mexican
🌯|burrito|food mexican wrap
🫔|tamale|food masa mexican tamal wrapped
🥙|stuffed flatbread|food gyro mediterranean doner falafel
🧆|falafel|food mediterranean chickpea falfel meatball
🥚|egg|food chicken breakfast easter
🍳|cooking|food breakfast kitchen egg skillet
🥘|shallow pan of food|cooking casserole paella skillet curry
🍲|pot of food|meat soup hot bowl stew
🫕|fondue|cheese pot food chocolate melted
🥣|bowl with spoon|food breakfast cereal oatmeal porridge
🥗|green salad|food healthy lettuce vegetable
🍿|popcorn|food movie theater films snack
🧈|butter|food cook dairy
🧂|salt|condiment shaker
🥫|canned food|soup tomatoes can preserve tin
🍱|bento box|food japanese lunch assets
🍘|rice cracker|food japanese snack senbei
🍙|rice ball|food japanese onigiri omusubi
🍚|cooked rice|food asian boiled bowl steamed
🍛|curry rice|food spicy hot indian
🍜|steaming bowl|food japanese noodle chopsticks ramen
🍝|spaghetti|food italian pasta noodle
🍠|roasted sweet potato|food nature plant goguma yam
🍢|oden|skewer food japanese kebab seafood
🍣|sushi|food fish japanese rice sashimi
🍤|fried shrimp|food animal appetizer summer prawn
🍥|fish cake with swirl|food japan sea beach narutomaki
🥮|moon cake|food autumn dessert festival mooncake
🍡|dango|food dessert sweet japanese barbecue
🥟|dumpling|food empanada pierogi potsticker gyoza
🥠|fortune cookie|food prophecy dessert
🥡|takeout box|food leftovers chinese container out
🍦|soft ice cream|food hot dessert summer icecream
🍧|shaved ice|hot dessert summer cone snow
🍨|ice cream|food hot dessert bowl sweet
🍩|doughnut|food dessert snack sweet donut
🍪|cookie|food snack oreo chocolate sweet
🎂|birthday cake|food dessert candles celebration party
🍰|shortcake|food dessert cake pastry piece
🧁|cupcake|food dessert bakery sweet cake
🥧|pie|food dessert pastry filling sweet
🍫|chocolate bar|food snack dessert sweet candy
🍬|candy|snack dessert sweet lolly
🍭|lollipop|food snack candy sweet dessert
🍮|custard|dessert food pudding flan caramel
🍯|honey pot|bees sweet kitchen honeypot
🍼|baby bottle|food container milk drink feeding
🥛|glass of milk|beverage drink cow
☕|hot beverage|caffeine latte espresso coffee mug
🫖|teapot|drink hot kettle pot tea
🍵|teacup without handle|drink bowl breakfast green british
🍶|sake|wine drink drunk beverage japanese
🍾|bottle with popping cork|drink wine celebration bar bubbly
🍷|wine glass|drink beverage drunk alcohol booze
🍸|cocktail glass|drink drunk alcohol beverage booze
🍹|tropical drink|beverage cocktail summer beach alcohol
🍺|beer mug|relax beverage drink drunk party
🍻|clinking beer mugs|relax beverage drink drunk party
🥂|clinking glasses|beverage drink party alcohol celebrate
🥃|tumbler glass|drink beverage drunk alcohol liquor
🫗|pouring liquid|cup water drink empty glass
🥤|cup with straw|drink soda juice malt milkshake
🧋|bubble tea|taiwan boba milk straw momi
🧃|beverage box|drink juice straw sweet
🧉|mate|drink tea beverage bombilla yerba
🧊|ice|water cold cube iceberg
🥢|chopsticks|food hashi jeotgarak kuaizi
🍽️|fork and knife with plate|food eat meal lunch dinner
🍴|fork and knife|cutlery kitchen cooking silverware tableware
🥄|spoon|cutlery kitchen tableware
🔪|kitchen knife|blade cutlery weapon butchers chop
🫙|jar|container sauce condiment empty store
🏺|amphora|vase jar aquarius cooking drink`,
  ],
  [
    'travel',
    'Travel',
    '🚲',
    `🌍|globe showing Europe-Africa|world earth international planet
🌎|globe showing Americas|world usa earth international planet
🌏|globe showing Asia-Australia|world east earth international planet
🌐|globe with meridians|earth international world internet interweb
🗺️|world map|location direction travel
🗾|map of Japan|nation country japanese asia silhouette
🧭|compass|magnetic navigation orienteering
🏔️|snow-capped mountain|photo nature environment winter cold
⛰️|mountain|photo nature environment
🌋|volcano|photo nature disaster eruption mountain
🗻|mount fuji|photo mountain nature japanese capped
🏕️|camping|photo outdoors tent campsite
🏖️|beach with umbrella|weather summer sunny sand mojito
🏜️|desert|photo warm saharah
🏝️|desert island|photo tropical mojito
🏞️|national park|photo environment nature
🏟️|stadium|photo place sports concert venue
🏛️|classical building|art culture history
🏗️|building construction|wip working progress crane architectural
🧱|brick|bricks clay construction mortar wall
🪨|rock|stone boulder construction heavy solid
🪵|wood|nature timber trunk construction log
🛖|hut|house structure roundhouse yurt
🏘️|houses|buildings photo building group house
🏚️|derelict house|abandon evict broken building abandoned
🏠|house|building home
🏡|house with garden|home plant nature building tree
🏢|office building|bureau work city high rise
🏣|Japanese post office|building envelope communication japan mark
🏤|post office|building email european
🏥|hospital|building health surgery doctor cross
🏦|bank|building money sales cash business
🏨|hotel|building accomodation checkin accommodation
🏩|love hotel|like affection dating building heart
🏪|convenience store|building shopping groceries corner hour
🏫|school|building student education learn teach
🏬|department store|building shopping mall center shops
🏭|factory|building industry pollution smoke industrial
🏯|Japanese castle|photo building fortress
🏰|castle|building royalty history european turrets
💒|wedding|love like affection couple marriage
🗼|Tokyo tower|photo japanese eiffel red
🗽|Statue of Liberty|american newyork new york
⛪|church|building religion christ christian cross
🕌|mosque|islam worship minaret domed muslim
🛕|hindu temple|religion
🕍|synagogue|judaism worship temple jewish jew
⛩️|shinto shrine|temple japan kyoto kami michi
🕋|kaaba|mecca mosque islam muslim religion
⛲|fountain|photo summer water fresh feature
⛺|tent|photo camping outdoors
🌁|foggy|photo mountain bridge city fog
🌃|night with stars|evening city downtown star starry
🏙️|cityscape|photo night life urban building
🌄|sunrise over mountains|view vacation photo morning mountain
🌅|sunrise|morning view vacation photo sun
🌆|cityscape at dusk|photo evening sky buildings building
🌇|sunset|photo good morning dawn building
🌉|bridge at night|photo sanfrancisco gate golden weather
♨️|hot springs|bath warm relax hotsprings onsen
🎠|carousel horse|photo carnival activity entertainment fairground
🛝|playground slide|fun park amusement play
🎡|ferris wheel|photo carnival londoneye activity amusement
🎢|roller coaster|carnival playground photo fun activity
💈|barber pole|hair salon style haircut hairdresser
🎪|circus tent|festival carnival party activity big
🚂|locomotive|transportation vehicle train engine railway
🚃|railway car|transportation vehicle carriage electric railcar
🚄|high-speed train|transportation vehicle bullettrain railway shinkansen
🚅|bullet train|transportation vehicle speed fast public
🚆|train|transportation vehicle diesel electric passenger
🚇|metro|transportation mrt underground tube subway
🚈|light rail|transportation vehicle railway
🚉|station|transportation vehicle public platform railway
🚊|tram|transportation vehicle trolleybus
🚝|monorail|transportation vehicle
🚞|mountain railway|transportation vehicle car funicular train
🚋|tram car|transportation vehicle carriage public travel
🚌|bus|car vehicle transportation school
🚍|oncoming bus|vehicle transportation front
🚎|trolleybus|bart transportation vehicle bus tram
🚐|minibus|vehicle car transportation bus minivan
🚑|ambulance|health 911 hospital vehicle
🚒|fire engine|transportation cars vehicle department truck
🚓|police car|vehicle cars transportation law legal
🚔|oncoming police car|vehicle law legal enforcement 911
🚕|taxi|uber vehicle cars transportation new
🚖|oncoming taxi|vehicle cars uber front taxicab
🚗|automobile|red transportation vehicle car side
🚘|oncoming automobile|car vehicle transportation front
🚙|sport utility vehicle|transportation blue campervan car motorhome
🛻|pickup truck|car transportation vehicle
🚚|delivery truck|cars transportation vehicle resources
🚛|articulated lorry|vehicle cars transportation express green
🚜|tractor|vehicle car farming agriculture farm
🏎️|racing car|sports race fast formula one
🏍️|motorcycle|race sports fast motorbike racing
🛵|motor scooter|vehicle vespa sasha bike cycle
🦽|manual wheelchair|accessibility
🦼|motorized wheelchair|accessibility
🛺|auto rickshaw|move transportation tuk
🚲|bicycle|bike sports exercise hipster push
🛴|kick scooter|vehicle razor
🛹|skateboard|board skate
🛼|roller skate|footwear sports derby inline
🚏|bus stop|transportation wait busstop
🛣️|motorway|road cupertino interstate highway
🛤️|railway track|train transportation
🛢️|oil drum|barrell
⛽|fuel pump|gas station petroleum diesel fuelpump
🛞|wheel|car transport circle tire turn
🚨|police car light|ambulance 911 emergency alert error
🚥|horizontal traffic light|transportation signal
🚦|vertical traffic light|transportation driving semaphore signal
🛑|stop sign|octagonal
🚧|construction|wip progress caution warning barrier
⚓|anchor|ship ferry sea boat admiralty
🛟|ring buoy|life saver preserver float rescue
⛵|sailboat|ship summer transportation water sailing
🛶|canoe|boat paddle water ship
🚤|speedboat|ship transportation vehicle summer boat
🛳️|passenger ship|yacht cruise ferry vehicle
⛴️|ferry|boat ship yacht passenger
🛥️|motor boat|ship motorboat vehicle
🚢|ship|transportation titanic deploy boat cruise
✈️|airplane|vehicle transportation flight fly aeroplane
🛩️|small airplane|flight transportation fly vehicle aeroplane
🛫|airplane departure|airport flight landing aeroplane departures
🛬|airplane arrival|airport flight boarding aeroplane arrivals
🪂|parachute|fly glide hang parasail skydive
💺|seat|sit airplane transport bus flight
🚁|helicopter|transportation vehicle fly
🚟|suspension railway|vehicle transportation
🚠|mountain cableway|transportation vehicle ski cable gondola
🚡|aerial tramway|transportation vehicle ski cable car
🛰️|satellite|communication gps orbit spaceflight nasa
🚀|rocket|launch ship staffmode nasa outer
🛸|flying saucer|transportation vehicle ufo alien extraterrestrial
🛎️|bellhop bell|service hotel
🧳|luggage|packing travel suitcase
⌛|hourglass done|time clock oldschool limit exam
⏳|hourglass not done|oldschool time countdown flowing sand
⌚|watch|time accessories apple clock timepiece
⏰|alarm clock|time wake morning
⏱️|stopwatch|time deadline clock
⏲️|timer clock|alarm
🕰️|mantelpiece clock|time
🕛|twelve o’clock|0000 1200 time noon midnight
🕧|twelve-thirty|0030 1230 time late early
🕐|one o’clock|100 1300 time late early
🕜|one-thirty|130 1330 time late early
🕑|two o’clock|200 1400 time late early
🕝|two-thirty|230 1430 time late early
🕒|three o’clock|300 1500 time late early
🕞|three-thirty|330 1530 time late early
🕓|four o’clock|400 1600 time late early
🕟|four-thirty|430 1630 time late early
🕔|five o’clock|500 1700 time late early
🕠|five-thirty|530 1730 time late early
🕕|six o’clock|600 1800 time late early
🕡|six-thirty|630 1830 time late early
🕖|seven o’clock|700 1900 time late early
🕢|seven-thirty|730 1930 time late early
🕗|eight o’clock|800 2000 time late early
🕣|eight-thirty|830 2030 time late early
🕘|nine o’clock|900 2100 time late early
🕤|nine-thirty|930 2130 time late early
🕙|ten o’clock|1000 2200 time late early
🕥|ten-thirty|1030 2230 time late early
🕚|eleven o’clock|1100 2300 time late early
🕦|eleven-thirty|1130 2330 time late early
🌑|new moon|nature twilight planet space night
🌒|waxing crescent moon|nature twilight planet space night
🌓|first quarter moon|nature twilight planet space night
🌔|waxing gibbous moon|nature night sky gray twilight
🌕|full moon|nature yellow twilight planet space
🌖|waning gibbous moon|nature twilight planet space night
🌗|last quarter moon|nature twilight planet space night
🌘|waning crescent moon|nature twilight planet space night
🌙|crescent moon|night sleep sky evening magic
🌚|new moon face|nature twilight planet space night
🌛|first quarter moon face|nature twilight planet space night
🌜|last quarter moon face|nature twilight planet space night
🌡️|thermometer|weather temperature hot cold
☀️|sun|weather nature brightness summer beach
🌝|full moon face|nature twilight planet space night
🌞|sun with face|nature morning sky bright smiley
🪐|ringed planet|outerspace planets saturn saturnine space
⭐|star|night yellow gold medium white
🌟|glowing star|night sparkle awesome good magic
🌠|shooting star|night photo activity falling meteoroid
🌌|milky way|photo space stars galaxy night
☁️|cloud|weather sky cloudy overcast
⛅|sun behind cloud|weather nature cloudy morning fall
⛈️|cloud with lightning and rain|weather thunder
🌤️|sun behind small cloud|weather white
🌥️|sun behind large cloud|weather white
🌦️|sun behind rain cloud|weather white
🌧️|cloud with rain|weather
🌨️|cloud with snow|weather cold
🌩️|cloud with lightning|weather thunder
🌪️|tornado|weather cyclone twister cloud whirlwind
🌫️|fog|weather cloud
🌬️|wind face|gust air blow blowing cloud
🌀|cyclone|weather swirl blue cloud vortex
🌈|rainbow|nature happy unicorn face photo
🌂|closed umbrella|weather rain drizzle clothing pink
☂️|umbrella|weather spring clothing open rain
☔|umbrella with rain drops|rainy weather spring clothing drop
⛱️|umbrella on ground|weather summer beach parasol rain
⚡|high voltage|thunder weather lightning bolt fast
❄️|snowflake|winter season cold weather christmas
☃️|snowman|winter season cold weather christmas
⛄|snowman without snow|winter season cold weather christmas
☄️|comet|space
🔥|fire|hot cook flame burn lit
💧|droplet|water drip faucet spring cold
🌊|water wave|sea nature tsunami disaster beach`,
  ],
  [
    'activities',
    'Activities',
    '⚽',
    `🎃|jack-o-lantern|halloween light pumpkin creepy fall
🎄|Christmas tree|festival vacation december xmas celebration
🎆|fireworks|photo festival carnival congratulations activity
🎇|sparkler|stars night shine activity celebration
🧨|firecracker|dynamite boom explode explosion explosive
✨|sparkles|stars shine shiny cool awesome
🎈|balloon|party celebration birthday circus activity
🎉|party popper|congratulations birthday magic circus celebration
🎊|confetti ball|festival party birthday circus activity
🎋|tanabata tree|plant nature branch summer bamboo
🎍|pine decoration|japanese plant nature vegetable panda
🎎|Japanese dolls|toy kimono activity celebration doll
🎏|carp streamer|fish japanese koinobori banner activity
🎐|wind chime|nature ding spring bell activity
🎑|moon viewing ceremony|photo japan asia tsukimi activity
🧧|red envelope|gift ang good lai luck
🎀|ribbon|decoration pink girl bowtie bow
🎁|wrapped gift|present birthday christmas xmas box
🎗️|reminder ribbon|sports cause support awareness celebration
🎟️|admission tickets|sports concert entrance entertainment ticket
🎫|ticket|event concert pass activity admission
🎖️|military medal|award winning army celebration decoration
🏆|trophy|win award contest place ftw
🏅|sports medal|award winning gold winner
🥇|1st place medal|award winning first gold
🥈|2nd place medal|award second silver
🥉|3rd place medal|award third bronze
⚽|soccer ball|sports football
⚾|baseball|sports balls ball softball
🥎|softball|sports balls ball game glove
🏀|basketball|sports balls nba ball hoop
🏐|volleyball|sports balls ball game
🏈|american football|sports balls nfl ball gridiron
🏉|rugby football|sports team ball league union
🎾|tennis|sports balls green ball racket
🥏|flying disc|sports frisbee ultimate game golf
🎳|bowling|sports fun play ball game
🏏|cricket game|sports ball bat field
🏑|field hockey|sports ball game stick
🏒|ice hockey|sports game puck stick
🥍|lacrosse|sports ball stick game goal
🏓|ping pong|sports pingpong ball bat game
🏸|badminton|sports birdie game racquet shuttlecock
🥊|boxing glove|sports fighting
🥋|martial arts uniform|judo karate taekwondo
🥅|goal net|sports catch
⛳|flag in hole|sports business summer golf
⛸️|ice skate|sports skating
🎣|fishing pole|food hobby summer entertainment fish
🤿|diving mask|sport ocean scuba snorkeling
🎽|running shirt|play pageant athletics marathon sash
🎿|skis|sports winter cold snow boot
🛷|sled|sleigh luge toboggan sledge
🥌|curling stone|sports game rock
🎯|bullseye|direct hit game play bar
🪀|yo-yo|toy fluctuate yoyo
🪁|kite|wind fly soar toy
🔫|water pistol|violence weapon revolver gun handgun
🎱|pool 8 ball|hobby game luck magic 8ball
🔮|crystal ball|disco party magic circus fortune
🪄|magic wand|supernature power witch wizard
🎮|video game|play console ps4 controller entertainment
🕹️|joystick|game play entertainment video
🎰|slot machine|bet gamble vegas fruit luck
🎲|game die|dice random tabletop play luck
🧩|puzzle piece|interlocking clue jigsaw
🧸|teddy bear|plush stuffed plaything toy
🪅|piñata|pinata mexico candy celebration party
🪩|mirror ball|disco dance party glitter
🪆|nesting dolls|matryoshka toy doll russia russian
♠️|spade suit|poker cards suits magic black
♥️|heart suit|poker cards magic suits black
♦️|diamond suit|poker cards magic suits black
♣️|club suit|poker cards magic suits black
♟️|chess pawn|expendable black dupe game piece
🃏|joker|poker cards game play magic
🀄|mahjong red dragon|game play chinese kanji tile
🎴|flower playing cards|game sunset red activity card
🎭|performing arts|acting theater drama activity art
🖼️|framed picture|photography art frame museum painting
🎨|artist palette|design paint draw colors activity
🧵|thread|needle sewing spool string crafts
🪡|sewing needle|stitches embroidery sutures tailoring
🧶|yarn|ball crochet knit crafts
🪢|knot|rope scout tangled tie twine`,
  ],
  [
    'objects',
    'Objects',
    '💡',
    `👓|glasses|fashion accessories eyesight nerdy dork
🕶️|sunglasses|face cool accessories dark eye
🥽|goggles|eyes protection safety clothing eye
🥼|lab coat|doctor experiment scientist chemist clothing
🦺|safety vest|protection emergency
👔|necktie|shirt suitup formal fashion cloth
👕|t-shirt|fashion cloth casual tee clothing
👖|jeans|fashion shopping clothing denim pants
🧣|scarf|neck winter clothes clothing
🧤|gloves|hands winter clothes clothing hand
🧥|coat|jacket clothing
🧦|socks|stockings clothes clothing pair stocking
👗|dress|clothes fashion shopping clothing gown
👘|kimono|dress fashion women female japanese
🥻|sari|dress clothing saree shari
🩱|one-piece swimsuit|fashion bathing clothing suit swim
🩲|briefs|clothing bathing brief suit swim
🩳|shorts|clothing bathing pants suit swim
👙|bikini|swimming female woman girl fashion
👚|woman’s clothes|fashion shopping bags female blouse
🪭|folding hand fan|flamenco hot sensu
👛|purse|fashion accessories money sales shopping
👜|handbag|fashion accessory accessories shopping bag
👝|clutch bag|accessories shopping clothing pouch small
🛍️|shopping bags|mall buy purchase bag hotel
🎒|backpack|student education bag activity rucksack
🩴|thong sandal|footwear summer beach flip flops
👞|man’s shoe|fashion male brown clothing dress
👟|running shoe|shoes sports sneakers athletic clothing
🥾|hiking boot|backpacking camping clothing
🥿|flat shoe|ballet slipper clothing
👠|high-heeled shoe|fashion shoes female pumps stiletto
👡|woman’s sandal|shoes fashion flip flops clothing
🩰|ballet shoes|dance clothing pointe shoe
👢|woman’s boot|shoes fashion boots clothing cowgirl
🪮|hair pick|afro comb
👑|crown|king kod leader royalty lord
👒|woman’s hat|fashion accessories female lady spring
🎩|top hat|magic gentleman classy circus activity
🎓|graduation cap|school college degree university hat
🧢|billed cap|baseball clothing hat
🪖|military helmet|army protection soldier warrior
⛑️|rescue worker’s helmet|construction build aid cross face
📿|prayer beads|dhikr religious clothing necklace religion
💄|lipstick|female girl fashion woman cosmetics
💍|ring|wedding propose marriage valentines diamond
💎|gem stone|blue ruby diamond jewelry gemstone
🔇|muted speaker|sound volume silence quiet cancellation
🔈|speaker low volume|sound silence broadcast soft
🔉|speaker medium volume|broadcast low one reduce sound
🔊|speaker high volume|noise noisy broadcast entertainment increase
📢|loudspeaker|volume sound address announcement bullhorn
📣|megaphone|sound speaker volume bullhorn cheering
📯|postal horn|instrument music bugle communication entertainment
🔔|bell|sound notification christmas xmas chime
🔕|bell with slash|sound volume mute quiet silent
🎼|musical score|treble clef compose activity entertainment
🎵|musical note|score tone sound activity beamed
🎶|musical notes|music score activity entertainment multiple
🎙️|studio microphone|sing recording artist talkshow mic
🎚️|level slider|scale music
🎛️|control knobs|dial music
🎤|microphone|sound music sing talkshow activity
🎧|headphone|music score gadgets activity earbud
📻|radio|communication music podcast program digital
🎷|saxophone|music instrument jazz blues activity
🎺|trumpet|music brass activity entertainment horn
🪗|accordion|music accordian box concertina squeeze
🎸|guitar|music instrument activity bass electric
🎹|musical keyboard|piano instrument compose activity entertainment
🎻|violin|music instrument orchestra symphony activity
🪕|banjo|music instructment activity entertainment instrument
🥁|drum|music instrument drumsticks snare
🪘|long drum|music beat conga djembe rhythm
🪇|maracas|music instrument percussion shaker
🪈|flute|bamboo music instrument pied piper
📱|mobile phone|technology apple gadgets dial cell
📲|mobile phone with arrow|iphone incoming call calling cell
☎️|telephone|technology communication dial black phone
📞|telephone receiver|technology communication dial call handset
📟|pager|bbcall oldschool 90s beeper bleeper
📠|fax machine|communication technology facsimile
🔋|battery|power energy sustain phone
🪫|low battery|drained dead electronic energy red
🔌|electric plug|charger power adaptor cable electricity
💻|laptop|technology screen display monitor computer
🖥️|desktop computer|technology computing screen imac
🖨️|printer|paper ink computer
⌨️|keyboard|technology computer type input text
🖱️|computer mouse|click button three
🖲️|trackball|technology trackpad computer
💽|computer disk|technology record data 90s entertainment
💾|floppy disk|oldschool technology save 90s 80s
💿|optical disk|technology dvd disc 90s compact
📀|dvd|disk disc computer entertainment optical
🧮|abacus|calculation count counting frame math
🎥|movie camera|film record activity cinema entertainment
🎞️|film frames|movie cinema entertainment strip
📽️|film projector|video tape record movie cinema
🎬|clapper board|movie film record activity clapboard
📺|television|technology program oldschool show entertainment
📷|camera|gadgets photography digital entertainment photo
📸|camera with flash|photography gadgets photo video snapshots
📹|video camera|film record camcorder entertainment
📼|videocassette|record video oldschool 90s 80s
🔍|magnifying glass tilted left|search zoom find detective icon
🔎|magnifying glass tilted right|search zoom find detective icon
🕯️|candle|fire wax light
💡|light bulb|electricity idea comic electric
🔦|flashlight|dark camping sight night electric
🏮|red paper lantern|light halloween spooky asian bar
🪔|diya lamp|lighting oil
📔|notebook with decorative cover|classroom notes record paper study
📕|closed book|read library knowledge textbook learn
📖|open book|read library knowledge literature learn
📗|green book|read library knowledge study textbook
📘|blue book|read library knowledge learn study
📙|orange book|read library knowledge textbook study
📚|books|literature library study book pile
📓|notebook|stationery record notes paper study
📒|ledger|notes paper binder book bound
📃|page with curl|documents office paper curled document
📜|scroll|documents ancient history paper degree
📄|page facing up|documents office paper information document
📰|newspaper|press headline communication news paper
🗞️|rolled-up newspaper|press headline delivery news paper
📑|bookmark tabs|favorite save order tidy mark
🔖|bookmark|favorite label save mark price
🏷️|label|sale tag
🪙|coin|money currency gold metal silver
💰|money bag|dollar payment coins sale cream
💴|yen banknote|money sales japanese dollar currency
💵|dollar banknote|money sales bill currency american
💶|euro banknote|money sales dollar currency bank
💷|pound banknote|british sterling money sales bills
💸|money with wings|dollar bills payment sale bank
💳|credit card|money sales dollar bill payment
🧾|receipt|accounting expenses bookkeeping evidence proof
💹|chart increasing with yen|graph presentation stats bank currency
✉️|envelope|letter postal inbox communication email
📧|e-mail|communication inbox email letter symbol
📨|incoming envelope|email inbox communication fast letter
📩|envelope with arrow|email communication above down downwards
📤|outbox tray|inbox email box communication letter
📥|inbox tray|email documents box communication letter
📦|package|mail gift cardboard box moving
📫|closed mailbox with raised flag|email inbox communication mail postbox
📪|closed mailbox with lowered flag|email communication inbox mail postbox
📬|open mailbox with raised flag|email inbox communication mail postbox
📭|open mailbox with lowered flag|email inbox communication mail postbox
📮|postbox|email letter envelope communication mail
🗳️|ballot box with ballot|election vote voting
✏️|pencil|stationery write paper writing school
✒️|black nib|pen stationery writing write fountain
🖋️|fountain pen|stationery writing write communication left
🖊️|pen|stationery writing write ballpoint communication
🖌️|paintbrush|drawing creativity art brush communication
🖍️|crayon|drawing creativity communication left lower
📝|memo|write documents stationery pencil paper
💼|briefcase|business documents work law legal
📁|file folder|documents business office closed directory
📂|open file folder|documents load
🗂️|card index dividers|organizing business stationery
📅|calendar|schedule date day emoji july
📆|tear-off calendar|schedule date planning day desk
🗒️|spiral notepad|memo stationery note pad
🗓️|spiral calendar|date schedule planning pad
📇|card index|business stationery rolodex system
📈|chart increasing|graph presentation stats recovery business
📉|chart decreasing|graph presentation stats recession business
📊|bar chart|graph presentation stats metrics
📋|clipboard|stationery documents
📌|pushpin|stationery mark here location pin
📍|round pushpin|stationery location map here dropped
📎|paperclip|documents stationery clippy
🖇️|linked paperclips|documents stationery communication link paperclip
📏|straight ruler|stationery calculate length math school
📐|triangular ruler|stationery math architect sketch set
✂️|scissors|stationery cut black cutting tool
🗃️|card file box|business stationery database
🗄️|file cabinet|filing organizing
🗑️|wastebasket|bin trash rubbish garbage toss
🔒|locked|security password padlock closed lock
🔓|unlocked|privacy security lock open padlock
🔏|locked with pen|security secret fountain ink lock
🔐|locked with key|security privacy closed lock secure
🔑|key|lock door password gold
🗝️|old key|lock door password clue
🔨|hammer|tools build create claw handyman
🪓|axe|tool chop cut hatchet split
⛏️|pick|tools dig mining pickaxe tool
⚒️|hammer and pick|tools build create tool
🛠️|hammer and wrench|tools build create spanner tool
🗡️|dagger|weapon knife
⚔️|crossed swords|weapon
💣|bomb|boom explode explosion terrorism comic
🪃|boomerang|weapon australia rebound repercussion
🏹|bow and arrow|sports archer archery sagittarius tool
🛡️|shield|protection security weapon
🪚|carpentry saw|cut chop carpenter hand lumber
🔧|wrench|tools diy ikea fix maintainer
🪛|screwdriver|tools screw tool
🔩|nut and bolt|handy tools fix screw tool
⚙️|gear|cog cogwheel tool
🗜️|clamp|tool compress compression table vice
⚖️|balance scale|law fairness weight justice libra
🦯|white cane|probing accessibility blind
🔗|link|rings url chain hyperlink linked
⛓️|chains|lock arrest chain
🪝|hook|tools catch crook curve ensnare
🧰|toolbox|tools diy fix maintainer mechanic
🧲|magnet|attraction magnetic horseshoe
🪜|ladder|tools climb rung step tool
⚗️|alembic|distilling science experiment chemistry tool
🧪|test tube|chemistry experiment lab science chemist
🧫|petri dish|bacteria biology culture lab biologist
🧬|dna|biologist genetics life double evolution
🔬|microscope|laboratory experiment zoomin science study
🔭|telescope|stars space zoom science astronomy
📡|satellite antenna|communication future radio space dish
💉|syringe|health hospital drugs blood medicine
🩸|drop of blood|period hurt harm wound bleed
💊|pill|health medicine doctor pharmacy drug
🩹|adhesive bandage|heal aid band doctor medicine
🩼|crutch|accessibility assist aid cane disability
🩺|stethoscope|health doctor heart medicine healthcheck
🩻|x-ray|skeleton medicine bones doctor medical
🚪|door|house entry exit doorway front
🛗|elevator|lift accessibility hoist
🪞|mirror|reflection reflector speculum
🪟|window|scenery air frame fresh glass
🛏️|bed|sleep rest bedroom hotel
🛋️|couch and lamp|read chill hotel lounge settee
🪑|chair|sit furniture seat
🚽|toilet|restroom washroom bathroom potty loo
🪠|plunger|toilet cup force plumber suction
🚿|shower|clean water bathroom bath head
🛁|bathtub|clean shower bathroom bath bubble
🪤|mouse trap|cheese bait mousetrap rodent snare
🪒|razor|cut sharp shave
🧴|lotion bottle|moisturizer sunscreen shampoo
🧷|safety pin|diaper punk rock
🧹|broom|cleaning sweeping witch brush sweep
🧺|basket|laundry farming picnic
🧻|roll of paper|toilet towels
🪣|bucket|water container cask pail vat
🧼|soap|bar bathing cleaning lather soapdish
🫧|bubbles|soap fun carbonation sparkling burp
🪥|toothbrush|hygiene dental bathroom brush clean
🧽|sponge|absorbing cleaning porous
🧯|fire extinguisher|quench extinguish
🛒|shopping cart|trolley
🚬|cigarette|kills tobacco joint smoke activity
⚰️|coffin|vampire dead die death rip
🪦|headstone|death rip grave cemetery graveyard
⚱️|funeral urn|dead die death rip ashes
🧿|nazar amulet|bead charm evil eye talisman
🪬|hamsa|religion protection amulet fatima hand
🗿|moai|rock easter island carving face
🪧|placard|announcement demonstration lawn picket post
🪪|identification card|document credentials license security`,
  ],
  [
    'symbols',
    'Symbols',
    '💜',
    `🏧|ATM sign|money sales cash payment bank
🚮|litter in bin sign|human info its litterbox person
🚰|potable water|liquid restroom cleaning faucet drink
♿|wheelchair symbol|disabled accessibility access accessible bathroom
🚹|men’s room|toilet restroom gender male lavatory
🚺|women’s room|woman female toilet loo restroom
🚻|restroom|toilet refresh gender bathroom lavatory
🚼|baby symbol|child change changing nursery station
🚾|water closet|toilet restroom lavatory
🛂|passport control|custom border permissions authorization roles
🛃|customs|passport border
🛄|baggage claim|airport transport
🛅|left luggage|travel baggage key locked locker
⚠️|warning|exclamation wip alert error problem
🚸|children crossing|school warning danger sign driving
⛔|no entry|limit security privacy bad denied
🚫|prohibited|forbid stop limit denied disallow
🚳|no bicycles|bikes bicycle bike cyclist prohibited
🚭|no smoking|cigarette smell smoke forbidden not
🚯|no littering|trash bin garbage circle forbidden
🚱|non-potable water|drink faucet tap circle drinking
🚷|no pedestrians|rules crossing walking circle forbidden
📵|no mobile phones|iphone mute circle cell communication
🔞|no one under eighteen|drink pub night minor circle
☢️|radioactive|nuclear danger international radiation sign
☣️|biohazard|danger sign
⬆️|up arrow|continue top direction black cardinal
↗️|up-right arrow|point direction diagonal northeast east
➡️|right arrow|next black cardinal direction east
↘️|down-right arrow|direction diagonal southeast east intercardinal
⬇️|down arrow|direction bottom black cardinal downwards
↙️|down-left arrow|direction diagonal southwest intercardinal lower
⬅️|left arrow|previous back black cardinal direction
↖️|up-left arrow|point direction diagonal northwest intercardinal
↕️|up-down arrow|direction way vertical arrows intercardinal
↔️|left-right arrow|shape direction horizontal sideways arrows
↩️|right arrow curving left|back return undo enter curved
↪️|left arrow curving right|return rotate direction email forward
⤴️|right arrow curving up|direction top heading pointing rightwards
⤵️|right arrow curving down|direction bottom curved downwards heading
🔃|clockwise vertical arrows|sync cycle round repeat arrow
🔄|counterclockwise arrows button|sync cycle anticlockwise arrow circle
🔙|BACK arrow|words return above leftwards
🔚|END arrow|words above leftwards
🔛|ON! arrow|words above exclamation left mark
🔜|SOON arrow|words above rightwards
🔝|TOP arrow|words above upwards
🛐|place of worship|religion church temple prayer building
⚛️|atom symbol|science physics chemistry atheist
🕉️|om|hinduism buddhism sikhism jainism aumkara
✡️|star of David|judaism jew jewish magen religion
☸️|wheel of dharma|hinduism buddhism sikhism jainism buddhist
☯️|yin yang|balance religion tao taoist
✝️|latin cross|christianity christian religion
☦️|orthodox cross|suppedaneum religion christian
☪️|star and crescent|islam muslim religion
☮️|peace symbol|hippie sign
🕎|menorah|hanukkah candles jewish branches candelabrum
🔯|dotted six-pointed star|religion jewish hexagram dot fortune
🪯|khanda|sikhism religion
♈|Aries|sign zodiac astrology ram
♉|Taurus|sign zodiac astrology bull
♊|Gemini|sign zodiac astrology twins
♋|Cancer|sign zodiac astrology crab
♌|Leo|sign zodiac astrology lion
♍|Virgo|sign zodiac astrology maiden virgin
♎|Libra|sign zodiac astrology balance justice
♏|Scorpio|sign zodiac astrology scorpion scorpius
♐|Sagittarius|sign zodiac astrology archer
♑|Capricorn|sign zodiac astrology goat
♒|Aquarius|sign zodiac astrology bearer water
♓|Pisces|sign zodiac astrology fish
⛎|Ophiuchus|sign constellation astrology bearer serpent
🔀|shuffle tracks button|music random arrow arrows crossed
🔂|repeat single button|loop arrow arrows circle circled
⏩|fast-forward button|play speed continue arrow black
⏭️|next track button|forward arrow bar black double
⏯️|play or pause button|arrow bar black double pointing
◀️|reverse button|left direction arrow backward black
⏪|fast reverse button|play arrow black double left
⏮️|last track button|backward arrow bar black double
🔼|upwards button|triangle direction point forward top
⏫|fast up button|direction top arrow black double
🔽|downwards button|direction bottom arrow down pointing
⏬|fast down button|direction bottom arrow black double
🎦|cinema|record film movie curtain stage
📶|antenna bars|reception phone internet connection wifi
🛜|wireless|wifi internet contactless signal
📳|vibration mode|phone cell communication heart mobile
📴|mobile phone off|mute silence quiet cell communication
♀️|female sign|woman women lady girl symbol
♂️|male sign|man boy men mars symbol
⚧️|transgender symbol|lgbtq female lgbt male pride
✖️|multiply|multiplication sign math calculation cancel
➕|plus|sign math calculation addition more
➖|minus|sign math calculation subtract less
➗|divide|division sign math calculation heavy
🟰|heavy equals sign|math equality
♾️|infinity|forever paper permanent sign unbounded
‼️|double exclamation mark|surprise bangbang punctuation red
⁉️|exclamation question mark|wat punctuation surprise interrobang red
❓|red question mark|doubt confused black ornament punctuation
❔|white question mark|doubts gray huh confused grey
❕|white exclamation mark|surprise punctuation gray wow warning
❗|red exclamation mark|heavy danger surprise punctuation wow
〰️|wavy dash|draw line moustache mustache squiggle
💱|currency exchange|money sales dollar travel bank
💲|heavy dollar sign|money sales payment currency buck
⚕️|medical symbol|health hospital aesculapius asclepius asklepios
♻️|recycling symbol|arrow environment garbage trash black
⚜️|fleur-de-lis|decorative scout new orleans saints
🔱|trident emblem|weapon spear anchor pitchfork ship
📛|name badge|fire forbid tag tofu
⭕|hollow red circle|round correct heavy large mark
✅|check mark button|agree vote election answer tick
☑️|check box with check|agree confirm vote election yes
✔️|check mark|nike answer yes tick heavy
❌|cross mark|delete remove cancel red multiplication
❎|cross mark button|deny negative square squared
➰|curly loop|scribble draw shape squiggle curl
➿|double curly loop|tape cassette curl curling voicemail
〽️|part alternation mark|graph presentation stats business economics
✳️|eight-spoked asterisk|star sparkle
✴️|eight-pointed star|shape polygon black orange
❇️|sparkle|stars awesome good fireworks
©️|copyright|license circle law legal sign
®️|registered|alphabet circle sign
™️|trade mark|trademark brand law legal sign
#️⃣|keycap #|symbol twitter hash hashtag key
*️⃣|keycap *|star asterisk
0️⃣|keycap 0|numbers null zero digit
1️⃣|keycap 1|numbers one digit
2️⃣|keycap 2|numbers prime two digit
3️⃣|keycap 3|numbers prime three digit
4️⃣|keycap 4|numbers four digit
5️⃣|keycap 5|numbers prime five digit
6️⃣|keycap 6|numbers six digit
7️⃣|keycap 7|numbers prime seven digit
8️⃣|keycap 8|numbers eight digit
9️⃣|keycap 9|numbers nine digit
🔟|keycap 10|numbers ten number
🅰️|A button (blood type)|alphabet letter capital latin negative
🆎|AB button (blood type)|alphabet negative squared
🅱️|B button (blood type)|alphabet letter capital latin negative
🆒|COOL button|words sign square squared
🆓|FREE button|words sign squared
ℹ️|information|alphabet letter info lowercase source
Ⓜ️|circled M|alphabet letter capital circle latin
🆕|NEW button|words start fresh sign squared
🅾️|O button (blood type)|alphabet letter capital latin negative
🆗|OK button|good agree yes okay sign
🆘|SOS button|help words emergency 911 distress
🆙|UP! button|above high exclamation level mark
🔴|red circle|shape error danger geometric large
🟠|orange circle|round geometric large
🟡|yellow circle|round geometric large
🟢|green circle|round geometric large
🔵|blue circle|shape icon button geometric large
🟣|purple circle|round geometric large
🟤|brown circle|round geometric large
⚫|black circle|shape button round geometric medium
⚪|white circle|shape round geometric medium
🟥|red square|card geometric large
🟧|orange square|geometric large
🟨|yellow square|card geometric large
🟩|green square|geometric large
🟦|blue square|geometric large
🟪|purple square|geometric large
🟫|brown square|geometric large
⬛|black large square|shape icon button geometric
⬜|white large square|shape icon stone button geometric
◼️|black medium square|shape button icon geometric
◻️|white medium square|shape stone icon geometric
◾|black medium-small square|icon shape button geometric
◽|white medium-small square|shape stone icon button geometric
▪️|black small square|shape icon geometric
▫️|white small square|shape icon geometric
🔶|large orange diamond|shape jewel gem geometric
🔷|large blue diamond|shape jewel gem geometric
🔸|small orange diamond|shape jewel gem geometric
🔹|small blue diamond|shape jewel gem geometric
🔺|red triangle pointed up|shape direction top geometric pointing
🔻|red triangle pointed down|shape direction bottom geometric pointing
💠|diamond with a dot|jewel blue gem crystal fancy
🔳|white square button|shape input geometric outlined
🔲|black square button|shape input frame geometric`,
  ],
  [
    'flags',
    'Flags',
    '🏁',
    `🏁|chequered flag
🚩|triangular flag
🎌|crossed flags
🏴|black flag
🏳️|white flag
🏳️‍🌈|rainbow flag
🏳️‍⚧️|transgender flag
🏴‍☠️|pirate flag
🇦🇨|flag Ascension Island
🇦🇩|flag Andorra
🇦🇪|flag United Arab Emirates
🇦🇫|flag Afghanistan
🇦🇬|flag Antigua & Barbuda
🇦🇮|flag Anguilla
🇦🇱|flag Albania
🇦🇲|flag Armenia
🇦🇴|flag Angola
🇦🇶|flag Antarctica
🇦🇷|flag Argentina
🇦🇸|flag American Samoa
🇦🇹|flag Austria
🇦🇺|flag Australia
🇦🇼|flag Aruba
🇦🇽|flag Åland Islands
🇦🇿|flag Azerbaijan
🇧🇦|flag Bosnia & Herzegovina
🇧🇧|flag Barbados
🇧🇩|flag Bangladesh
🇧🇪|flag Belgium
🇧🇫|flag Burkina Faso
🇧🇬|flag Bulgaria
🇧🇭|flag Bahrain
🇧🇮|flag Burundi
🇧🇯|flag Benin
🇧🇱|flag St. Barthélemy
🇧🇲|flag Bermuda
🇧🇳|flag Brunei
🇧🇴|flag Bolivia
🇧🇶|flag Caribbean Netherlands
🇧🇷|flag Brazil
🇧🇸|flag Bahamas
🇧🇹|flag Bhutan
🇧🇻|flag Bouvet Island
🇧🇼|flag Botswana
🇧🇾|flag Belarus
🇧🇿|flag Belize
🇨🇦|flag Canada
🇨🇨|flag Cocos (Keeling) Islands
🇨🇩|flag Congo - Kinshasa
🇨🇫|flag Central African Republic
🇨🇬|flag Congo - Brazzaville
🇨🇭|flag Switzerland
🇨🇮|flag Côte d’Ivoire
🇨🇰|flag Cook Islands
🇨🇱|flag Chile
🇨🇲|flag Cameroon
🇨🇳|flag China
🇨🇴|flag Colombia
🇨🇵|flag Clipperton Island
🇨🇷|flag Costa Rica
🇨🇺|flag Cuba
🇨🇻|flag Cape Verde
🇨🇼|flag Curaçao
🇨🇽|flag Christmas Island
🇨🇾|flag Cyprus
🇨🇿|flag Czechia
🇩🇪|flag Germany
🇩🇬|flag Diego Garcia
🇩🇯|flag Djibouti
🇩🇰|flag Denmark
🇩🇲|flag Dominica
🇩🇴|flag Dominican Republic
🇩🇿|flag Algeria
🇪🇦|flag Ceuta & Melilla
🇪🇨|flag Ecuador
🇪🇪|flag Estonia
🇪🇬|flag Egypt
🇪🇭|flag Western Sahara
🇪🇷|flag Eritrea
🇪🇸|flag Spain
🇪🇹|flag Ethiopia
🇪🇺|flag European Union
🇫🇮|flag Finland
🇫🇯|flag Fiji
🇫🇰|flag Falkland Islands
🇫🇲|flag Micronesia
🇫🇴|flag Faroe Islands
🇫🇷|flag France
🇬🇦|flag Gabon
🇬🇧|flag United Kingdom
🇬🇩|flag Grenada
🇬🇪|flag Georgia
🇬🇫|flag French Guiana
🇬🇬|flag Guernsey
🇬🇭|flag Ghana
🇬🇮|flag Gibraltar
🇬🇱|flag Greenland
🇬🇲|flag Gambia
🇬🇳|flag Guinea
🇬🇵|flag Guadeloupe
🇬🇶|flag Equatorial Guinea
🇬🇷|flag Greece
🇬🇸|flag South Georgia & South Sandwich Islands
🇬🇹|flag Guatemala
🇬🇺|flag Guam
🇬🇼|flag Guinea-Bissau
🇬🇾|flag Guyana
🇭🇰|flag Hong Kong SAR China
🇭🇲|flag Heard & McDonald Islands
🇭🇳|flag Honduras
🇭🇷|flag Croatia
🇭🇹|flag Haiti
🇭🇺|flag Hungary
🇮🇨|flag Canary Islands
🇮🇩|flag Indonesia
🇮🇪|flag Ireland
🇮🇱|flag Israel
🇮🇲|flag Isle of Man
🇮🇳|flag India
🇮🇴|flag British Indian Ocean Territory
🇮🇶|flag Iraq
🇮🇷|flag Iran
🇮🇸|flag Iceland
🇮🇹|flag Italy
🇯🇪|flag Jersey
🇯🇲|flag Jamaica
🇯🇴|flag Jordan
🇯🇵|flag Japan
🇰🇪|flag Kenya
🇰🇬|flag Kyrgyzstan
🇰🇭|flag Cambodia
🇰🇮|flag Kiribati
🇰🇲|flag Comoros
🇰🇳|flag St. Kitts & Nevis
🇰🇵|flag North Korea
🇰🇷|flag South Korea
🇰🇼|flag Kuwait
🇰🇾|flag Cayman Islands
🇰🇿|flag Kazakhstan
🇱🇦|flag Laos
🇱🇧|flag Lebanon
🇱🇨|flag St. Lucia
🇱🇮|flag Liechtenstein
🇱🇰|flag Sri Lanka
🇱🇷|flag Liberia
🇱🇸|flag Lesotho
🇱🇹|flag Lithuania
🇱🇺|flag Luxembourg
🇱🇻|flag Latvia
🇱🇾|flag Libya
🇲🇦|flag Morocco
🇲🇨|flag Monaco
🇲🇩|flag Moldova
🇲🇪|flag Montenegro
🇲🇫|flag St. Martin
🇲🇬|flag Madagascar
🇲🇭|flag Marshall Islands
🇲🇰|flag North Macedonia
🇲🇱|flag Mali
🇲🇲|flag Myanmar (Burma)
🇲🇳|flag Mongolia
🇲🇴|flag Macao SAR China
🇲🇵|flag Northern Mariana Islands
🇲🇶|flag Martinique
🇲🇷|flag Mauritania
🇲🇸|flag Montserrat
🇲🇹|flag Malta
🇲🇺|flag Mauritius
🇲🇻|flag Maldives
🇲🇼|flag Malawi
🇲🇽|flag Mexico
🇲🇾|flag Malaysia
🇲🇿|flag Mozambique
🇳🇦|flag Namibia
🇳🇨|flag New Caledonia
🇳🇪|flag Niger
🇳🇫|flag Norfolk Island
🇳🇬|flag Nigeria
🇳🇮|flag Nicaragua
🇳🇱|flag Netherlands
🇳🇴|flag Norway
🇳🇵|flag Nepal
🇳🇷|flag Nauru
🇳🇺|flag Niue
🇳🇿|flag New Zealand
🇴🇲|flag Oman
🇵🇦|flag Panama
🇵🇪|flag Peru
🇵🇫|flag French Polynesia
🇵🇬|flag Papua New Guinea
🇵🇭|flag Philippines
🇵🇰|flag Pakistan
🇵🇱|flag Poland
🇵🇲|flag St. Pierre & Miquelon
🇵🇳|flag Pitcairn Islands
🇵🇷|flag Puerto Rico
🇵🇸|flag Palestinian Territories
🇵🇹|flag Portugal
🇵🇼|flag Palau
🇵🇾|flag Paraguay
🇶🇦|flag Qatar
🇷🇪|flag Réunion
🇷🇴|flag Romania
🇷🇸|flag Serbia
🇷🇺|flag Russia
🇷🇼|flag Rwanda
🇸🇦|flag Saudi Arabia
🇸🇧|flag Solomon Islands
🇸🇨|flag Seychelles
🇸🇩|flag Sudan
🇸🇪|flag Sweden
🇸🇬|flag Singapore
🇸🇭|flag St. Helena
🇸🇮|flag Slovenia
🇸🇯|flag Svalbard & Jan Mayen
🇸🇰|flag Slovakia
🇸🇱|flag Sierra Leone
🇸🇲|flag San Marino
🇸🇳|flag Senegal
🇸🇴|flag Somalia
🇸🇷|flag Suriname
🇸🇸|flag South Sudan
🇸🇹|flag São Tomé & Príncipe
🇸🇻|flag El Salvador
🇸🇽|flag Sint Maarten
🇸🇾|flag Syria
🇸🇿|flag Eswatini
🇹🇦|flag Tristan da Cunha
🇹🇨|flag Turks & Caicos Islands
🇹🇩|flag Chad
🇹🇫|flag French Southern Territories
🇹🇬|flag Togo
🇹🇭|flag Thailand
🇹🇯|flag Tajikistan
🇹🇰|flag Tokelau
🇹🇱|flag Timor-Leste
🇹🇲|flag Turkmenistan
🇹🇳|flag Tunisia
🇹🇴|flag Tonga
🇹🇷|flag Türkiye
🇹🇹|flag Trinidad & Tobago
🇹🇻|flag Tuvalu
🇹🇼|flag Taiwan
🇹🇿|flag Tanzania
🇺🇦|flag Ukraine
🇺🇬|flag Uganda
🇺🇲|flag U.S. Outlying Islands
🇺🇳|flag United Nations
🇺🇸|flag United States
🇺🇾|flag Uruguay
🇺🇿|flag Uzbekistan
🇻🇦|flag Vatican City
🇻🇨|flag St. Vincent & Grenadines
🇻🇪|flag Venezuela
🇻🇬|flag British Virgin Islands
🇻🇮|flag U.S. Virgin Islands
🇻🇳|flag Vietnam
🇻🇺|flag Vanuatu
🇼🇫|flag Wallis & Futuna
🇼🇸|flag Samoa
🇽🇰|flag Kosovo
🇾🇪|flag Yemen
🇾🇹|flag Mayotte
🇿🇦|flag South Africa
🇿🇲|flag Zambia
🇿🇼|flag Zimbabwe
🏴󠁧󠁢󠁥󠁮󠁧󠁿|flag England
🏴󠁧󠁢󠁳󠁣󠁴󠁿|flag Scotland
🏴󠁧󠁢󠁷󠁬󠁳󠁿|flag Wales`,
  ],
];

// ---- inlined from components/panelui/emoji-picker/sphere.ts ----
/**
 * Where an emoji sits on the sphere, and how the sphere is turned.
 *
 * Plain arithmetic, with nothing about React or the page in it. The sphere is
 * a grid wrapped round: a fixed number of rows, and columns without end, of
 * which the ones facing the reader are drawn. A list is laid down it column by
 * column, from the middle row outwards, so the first of them sit at the
 * equator, where they are largest.
 */

/** Rows of emoji from pole to pole. Odd, so one of them is the equator. */
export const ROWS = 9;
/** The angle from one row or column to the next. */
export const STEP = (17.5 * Math.PI) / 180;
/** Columns drawn each side of the one facing the reader. */
export const REACH = 5;

/** The order a column's rows are filled in: the equator, then outwards. */
export const ROW_ORDER: readonly number[] = (() => {
  const middle = (ROWS - 1) / 2;
  const order = [middle];
  for (let away = 1; away <= middle; away += 1) order.push(middle - away, middle + away);
  return order;
})();

const RANK = ROW_ORDER.reduce<number[]>((ranks, row, rank) => {
  ranks[row] = rank;
  return ranks;
}, []);

/** How many columns a list of this length takes. */
export const columnsFor = (count: number) => Math.max(1, Math.ceil(count / ROWS));

/** Wraps a column into the list's own columns, however far the sphere has been turned. */
export const wrap = (column: number, columns: number) => ((column % columns) + columns) % columns;

/** The place in the list at a column and row, or -1 past its end. */
export function indexAt(column: number, row: number, count: number): number {
  const index = wrap(column, columnsFor(count)) * ROWS + RANK[row]!;
  return index < count ? index : -1;
}

/** The column and row of a place in the list. */
export function cellOf(index: number): { column: number; row: number } {
  return { column: Math.floor(index / ROWS), row: ROW_ORDER[index % ROWS]! };
}

/** The column nearest to where the sphere is turned that shows the same thing as `column`. */
export function nearestColumn(column: number, columns: number, turned: number): number {
  const laps = Math.round((turned - column) / columns);
  return column + laps * columns;
}

export interface Place {
  x: number;
  y: number;
  z: number;
}

/**
 * Where a cell is, on a sphere of radius 1 turned to `turned` columns and
 * tipped by `tip`. Right is x, down is y, and z is towards the reader.
 */
export function placeOf(column: number, row: number, turned: number, tip: number): Place {
  const lon = (column - turned) * STEP;
  const lat = (row - (ROWS - 1) / 2) * STEP;
  const x = Math.cos(lat) * Math.sin(lon);
  const y = Math.sin(lat);
  const z = Math.cos(lat) * Math.cos(lon);
  return { x, y: y * Math.cos(tip) - z * Math.sin(tip), z: y * Math.sin(tip) + z * Math.cos(tip) };
}

/** One step of a spring with no bounce to it. */
export function follow(value: number, velocity: number, goal: number, stiffness: number, seconds: number) {
  const damping = 2 * Math.sqrt(stiffness);
  // Small steps, so a slow frame does not throw it past where it is going.
  const steps = Math.max(1, Math.ceil(seconds / 0.008));
  const dt = seconds / steps;
  let v = velocity;
  let x = value;
  for (let step = 0; step < steps; step += 1) {
    v += (stiffness * (goal - x) - damping * v) * dt;
    x += v * dt;
  }
  return { value: x, velocity: v };
}

/** A point on a circle, with 0 degrees to the right and 90 down, as SVG measures them. */
export const onCircle = (centre: number, radius: number, degrees: number) => ({
  x: centre + radius * Math.cos((degrees * Math.PI) / 180),
  y: centre + radius * Math.sin((degrees * Math.PI) / 180),
});

/** The `d` of an arc between two angles. `back` runs it anticlockwise, for text read along the foot of a circle. */
export function arcPath(centre: number, radius: number, from: number, to: number, back = false): string {
  const start = onCircle(centre, radius, from);
  const end = onCircle(centre, radius, to);
  const large = Math.abs(to - from) > 180 ? 1 : 0;
  const fixed = (value: number) => Math.round(value * 100) / 100;
  return `M${fixed(start.x)} ${fixed(start.y)}A${radius} ${radius} 0 ${large} ${back ? 0 : 1} ${fixed(end.x)} ${fixed(end.y)}`;
}

/* -------------------------------------------------------------------------- */
/* Emoji                                                                      */
/* -------------------------------------------------------------------------- */

export interface EmojiEntry {
  /** The emoji itself. */
  emoji: string;
  /** Its name: "grinning face". */
  name: string;
  /** Words to find it by besides its name. */
  keywords?: string;
  /** Whether it takes a skin tone. */
  tones?: boolean;
}

/** One line of the data: `*👋|waving hand|wave hello`. */
export function parseLine(line: string): EmojiEntry {
  const tones = line.startsWith('*');
  const [emoji, name, keywords] = (tones ? line.slice(1) : line).split('|');
  return { emoji: emoji!, name: name ?? '', keywords: keywords ?? '', tones };
}

const TONES = ['', '\u{1F3FB}', '\u{1F3FC}', '\u{1F3FD}', '\u{1F3FE}', '\u{1F3FF}'];

/** An emoji in a skin tone, from 0 for none to 5. The tone goes after the first person in it. */
export function withTone(entry: EmojiEntry, tone: number): string {
  const modifier = TONES[tone];
  if (!entry.tones || !modifier) return entry.emoji;
  const [first, ...rest] = [...entry.emoji];
  return first! + modifier + rest.filter((part, index) => !(index === 0 && part === '️')).join('');
}

/** The entries that match every word, those whose name starts with the search first. */
export function search(entries: readonly EmojiEntry[], query: string): number[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const found: { index: number; score: number }[] = [];
  entries.forEach((entry, index) => {
    const name = entry.name.toLowerCase();
    const all = `${name} ${entry.keywords ?? ''}`;
    let score = 0;
    for (const word of words) {
      const at = all.split(/[^a-z0-9]+/).findIndex((each) => each.startsWith(word));
      if (at < 0) return;
      score += name.startsWith(word) ? 0 : name.includes(word) ? 1 : 2;
    }
    found.push({ index, score });
  });
  return found.sort((a, b) => a.score - b.score || a.index - b.index).map((each) => each.index);
}

/**
 * EmojiPicker — chooses an emoji, from a sphere of all of them that turns
 * under the hand.
 *
 * ```tsx
 * <EmojiPicker onSelect={({ emoji }) => setText(text + emoji)}>
 *   <EmojiPicker.Field value={text} onChange={…} placeholder="Message">
 *     <EmojiPicker.Trigger />
 *   </EmojiPicker.Field>
 *   <EmojiPicker.Content>
 *     <EmojiPicker.Sphere />
 *   </EmojiPicker.Content>
 * </EmojiPicker>
 * ```
 *
 * ## A sphere instead of a scroll
 *
 * A grid of sixteen hundred emoji is a long scroll with no sense of where you
 * are in it. On the sphere the ones near the middle are large and the ones at
 * the edge say there is more that way, and a flick goes a long way. It is
 * endless, so the last category is one turn back from the first.
 *
 * ## Only what faces the reader
 *
 * The sphere is a window on a list. The cells facing the reader are drawn and
 * no others, about a hundred whatever the length of the list, and as it turns
 * the ones going over the edge come back in on the other side with something
 * else in them. They are moved without rendering.
 *
 * ## Everything round it is on its curve
 *
 * The search, the categories, the skin tones and the name of the emoji under
 * the pointer all sit on circles about the sphere, so the picker is one round
 * object and needs no panel behind it.
 *
 * ## Five ways to pick
 *
 * `Sphere` for all of them. `Fan` for all of them in half the height, rising
 * out of a search bar. `Panel` for a grid with categories and a preview,
 * where there is a form to sit in. `Reactions` for a row of the usual few.
 * `Dial` for eight in a ring round a button, chosen by direction.
 */

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const pickerVariants = tv({
  slots: {
    field: [
      'flex h-12 w-full min-w-0 items-center gap-1 rounded-full bg-muted ps-5 pe-1.5 text-[0.9375rem] transition-shadow',
      'focus-within:ring-2 focus-within:ring-ring/50',
    ],
    fieldInput: 'h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground',
    trigger: [
      'inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground outline-none',
      'transition-[background-color,color,scale] duration-150 hover:bg-foreground/[0.07] hover:text-foreground active:scale-90 data-popup-open:bg-foreground/[0.1] data-popup-open:text-foreground',
      'focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none [&_svg]:size-5',
    ],
    positioner: 'z-50 outline-none',
    content: [
      'origin-(--transform-origin) outline-none transition-[opacity,scale] duration-[380ms] ease-[cubic-bezier(0.23,1.1,0.32,1)]',
      'data-starting-style:scale-50 data-starting-style:opacity-0 data-ending-style:scale-75 data-ending-style:opacity-0 data-ending-style:duration-150 motion-reduce:transition-none',
    ],
    sphere: 'relative select-none',
    ball: [
      'absolute touch-none cursor-grab rounded-full outline-none active:cursor-grabbing',
      // The page is hidden behind it and darkens towards its edge, so it reads as solid.
      'bg-background shadow-[0_24px_60px_-24px_rgb(0_0_0/0.45)]',
    ],
    cell: 'pointer-events-none absolute left-1/2 top-1/2 flex items-center justify-center leading-none will-change-transform [backface-visibility:hidden]',
    chip: 'pointer-events-none absolute left-1/2 top-1/2 rounded-[28%] bg-foreground/[0.1] opacity-0 data-ring:bg-info/12 data-ring:ring-2 data-ring:ring-info',
    arcInput: 'absolute cursor-text bg-transparent p-0 text-transparent caret-transparent opacity-0 outline-none',
    arcText: 'fill-foreground text-[0.875rem] font-medium',
    arcHint: 'fill-muted-foreground text-[0.875rem]',
    arcName: 'fill-muted-foreground text-[0.8125rem] font-medium',
    dialButton: [
      'absolute flex size-7 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[0.9375rem] leading-none outline-none grayscale',
      'opacity-55 transition-[opacity,scale,filter,background-color] duration-200 hover:opacity-100 hover:grayscale-0 focus-visible:ring-2 focus-visible:ring-ring',
      'aria-pressed:scale-125 aria-pressed:bg-muted aria-pressed:opacity-100 aria-pressed:grayscale-0 motion-reduce:transition-none',
    ],
    toneButton: [
      'absolute flex size-5 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full outline-none',
      'after:size-2.5 after:rounded-full after:bg-(--tone) after:shadow-[inset_0_0_0_1px_rgb(0_0_0/0.12)] after:transition-[scale,box-shadow] after:duration-200 after:content-[""] hover:after:scale-125',
      'aria-checked:after:scale-[1.5] focus-visible:ring-2 focus-visible:ring-ring motion-reduce:after:transition-none',
    ],
    fan: 'relative flex select-none flex-col items-center',
    fanArch: 'relative touch-none cursor-grab overflow-hidden active:cursor-grabbing',
    fanSkin: 'absolute inset-x-0 top-0 aspect-square rounded-full border bg-popover',
    fanHub: 'absolute rounded-full border bg-muted',
    fanHubGlyph: 'pointer-events-none absolute -translate-x-1/2 leading-none',
    fanCell:
      'pointer-events-none absolute left-0 top-0 flex items-center justify-center leading-none will-change-transform',
    fanChip:
      'pointer-events-none absolute left-0 top-0 rounded-[30%] bg-foreground/[0.1] opacity-0 transition-opacity duration-100',
    fanTab: [
      'absolute flex size-6 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[0.8125rem] leading-none outline-none grayscale',
      'opacity-50 transition-[opacity,filter,scale] duration-150 hover:opacity-100 hover:grayscale-0 focus-visible:ring-2 focus-visible:ring-ring',
      'aria-pressed:scale-125 aria-pressed:opacity-100 aria-pressed:grayscale-0',
    ],
    fanBar: [
      'relative z-10 -mt-px flex h-12 items-center gap-2 rounded-full border bg-popover ps-4 pe-1.5 text-sm text-popover-foreground shadow-lg shadow-black/10 transition-[border-color,box-shadow]',
      'focus-within:border-info focus-within:ring-[3px] focus-within:ring-info/20 [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-muted-foreground',
    ],
    fanNote: 'max-w-36 shrink-0 truncate text-xs text-muted-foreground',
    fanTone: [
      'flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-lg leading-none outline-none transition-[background-color,scale] hover:bg-foreground/[0.07] active:scale-90 focus-visible:ring-2 focus-visible:ring-ring',
    ],
    panel:
      'flex h-[26rem] w-[21rem] max-w-[calc(100vw-1rem)] flex-col overflow-hidden rounded-2xl border bg-popover text-popover-foreground shadow-xl shadow-black/10',
    panelSearch: [
      'm-2 flex h-10 items-center gap-2 rounded-xl border bg-background px-3 text-sm transition-[border-color,box-shadow] focus-within:border-info focus-within:ring-[3px] focus-within:ring-info/20 dark:bg-input/30',
      '[&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-muted-foreground',
    ],
    panelInput: 'h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground/80',
    panelList:
      'min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 outline-none [scrollbar-color:var(--border)_transparent] [scrollbar-width:thin]',
    panelSection: '[contain-intrinsic-size:auto_20rem] [content-visibility:auto]',
    panelHeading: 'sticky top-0 z-10 bg-popover/95 px-1.5 py-1.5 text-xs font-medium text-muted-foreground',
    panelGrid: 'grid grid-cols-8',
    panelCell:
      'flex aspect-square cursor-pointer items-center justify-center rounded-lg text-[1.375rem] leading-none outline-none transition-[scale] duration-100 active:scale-90 data-active:bg-accent',
    panelEmpty: 'px-3 py-10 text-center text-sm text-muted-foreground',
    panelTabs: 'flex items-center justify-between border-t px-2 py-1.5',
    panelTab:
      'flex size-8 cursor-pointer items-center justify-center rounded-lg text-base leading-none outline-none grayscale opacity-60 transition-[opacity,filter,background-color] hover:opacity-100 hover:grayscale-0 focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-accent aria-pressed:opacity-100 aria-pressed:grayscale-0',
    preview: 'flex h-12 items-center gap-3 border-t bg-muted/50 px-3.5',
    previewGlyph: 'text-2xl leading-none',
    previewName: 'min-w-0 flex-1 truncate text-[0.8125rem] first-letter:uppercase',
    tones: 'flex items-center',
    reactions: [
      'inline-flex items-end gap-0.5 rounded-full border bg-popover p-1 text-popover-foreground shadow-lg shadow-black/10',
    ],
    reaction: [
      'relative flex size-10 origin-bottom cursor-pointer items-center justify-center rounded-full text-[1.375rem] leading-none outline-none',
      'transition-[scale,translate,background-color] duration-200 ease-[cubic-bezier(0.3,1.5,0.5,1)] hover:bg-foreground/[0.05] focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-info/14 motion-reduce:transition-none',
    ],
    reactionSeparator: 'mx-0.5 h-6 w-px self-center bg-border',
    dial: 'relative rounded-full outline-none',
    dialDisc: 'absolute inset-0 rounded-full border bg-popover shadow-xl shadow-black/10',
    dialWedge: 'pointer-events-none absolute inset-0 size-full text-foreground/[0.07]',
    dialItem: [
      'absolute left-1/2 top-1/2 flex size-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-2xl leading-none outline-none',
      'transition-[margin,scale,opacity] duration-[420ms] ease-[cubic-bezier(0.25,1.35,0.4,1)] starting:m-0! starting:scale-50 starting:opacity-0 data-active:scale-[1.3] motion-reduce:transition-none',
    ],
    dialMiddle:
      'absolute left-1/2 top-1/2 flex size-18 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-muted px-2 text-center text-[0.6875rem] leading-tight text-balance text-muted-foreground',
  },
});

/* -------------------------------------------------------------------------- */
/* Root                                                                       */
/* -------------------------------------------------------------------------- */

export interface EmojiCategory {
  /** Its id. */
  value: string;
  /** Its name: "Food". */
  label: string;
  /** The emoji that stands for it. */
  icon: string;
  /** Its emoji, in the order they are shown. */
  emojis: readonly EmojiEntry[];
}

export interface EmojiChoice {
  /** The emoji, in the chosen skin tone. */
  emoji: string;
  /** Its name: "waving hand". */
  name: string;
}

interface PickerContextValue {
  categories: readonly EmojiCategory[];
  entries: readonly EmojiEntry[];
  /** Where each category begins in `entries`. */
  starts: readonly number[];
  tone: number;
  setTone: (tone: number) => void;
  choose: (entry: EmojiEntry, from?: DOMRect) => void;
  open: boolean;
  /** Where a chosen emoji flies to. */
  target: { current: HTMLElement | null };
}

const PickerContext = createContext<PickerContextValue | null>(null);

function usePicker(part: string) {
  const picker = useContext(PickerContext);
  if (!picker) throw new Error(`${part} must be used inside <EmojiPicker>.`);
  return picker;
}

let built: readonly EmojiCategory[] | null = null;

/** Unicode's emoji, parsed the first time a picker needs them. */
function unicode(): readonly EmojiCategory[] {
  built ??= EMOJI_DATA.map(([value, label, icon, lines]) => ({
    value,
    label,
    icon,
    emojis: lines.split('\n').map(parseLine),
  }));
  return built;
}

export interface EmojiPickerProps extends Omit<Popover.Root.Props, 'children' | 'onSelect'> {
  /** Called with the emoji and its name when one is chosen. The picker stays open. */
  onSelect?: (choice: EmojiChoice) => void;
  /** The emoji to offer, by category. Default Unicode's, with English names. */
  categories?: readonly EmojiCategory[];
  /** The skin tone, from 0 for none to 5, when the caller holds it. */
  tone?: number;
  /** The skin tone to begin with, when the caller does not hold it. Default `0`. */
  defaultTone?: number;
  /** Called with the skin tone when another is chosen. */
  onToneChange?: (tone: number) => void;
  /** The emoji used lately, newest first, when the caller holds them. They come first. */
  recents?: readonly string[];
  /** The emoji used lately to begin with. */
  defaultRecents?: readonly string[];
  /** Called with the emoji used lately, newest first, when one is chosen. */
  onRecentsChange?: (recents: string[]) => void;
  children?: ReactNode;
}

/** How many of the emoji used lately are kept: the first two columns of the sphere. */
const KEPT = ROWS * 2;

/** Holds the emoji, the skin tone and the ones used lately, and opens `Content`. */
function EmojiPickerRoot({
  onSelect,
  categories: given,
  tone: toneProp,
  defaultTone = 0,
  onToneChange,
  recents: recentsProp,
  defaultRecents = [],
  onRecentsChange,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  children,
  ...props
}: EmojiPickerProps) {
  const [ownTone, setOwnTone] = useState(defaultTone);
  const [ownRecents, setOwnRecents] = useState<readonly string[]>(defaultRecents);
  const [ownOpen, setOwnOpen] = useState(defaultOpen);
  const tone = toneProp ?? ownTone;
  const recents = recentsProp ?? ownRecents;
  const open = openProp ?? ownOpen;
  const target = useRef<HTMLElement | null>(null);

  // Read when it opens, so the list does not move under the pointer as it is used.
  const [shelf, setShelf] = useState<readonly string[]>(recents);
  const latest = useRef(recents);
  latest.current = recents;
  useEffect(() => {
    if (open) setShelf(latest.current);
  }, [open]);

  const categories = useMemo<readonly EmojiCategory[]>(() => {
    const base = given ?? unicode();
    if (shelf.length === 0) return base;
    const all = base.flatMap((category) => category.emojis);
    const found = shelf.flatMap((emoji) => {
      // What was used may carry a tone, so it is matched without one.
      const plain = emoji.replace(/[\u{1F3FB}-\u{1F3FF}]/gu, '');
      const entry = all.find((each) => each.emoji === emoji || each.emoji.replace(/️/g, '') === plain.replace(/️/g, ''));
      return entry ? [{ ...entry, emoji: entry.emoji }] : [];
    });
    if (found.length === 0) return base;
    return [{ value: 'recent', label: 'Recent', icon: '🕘', emojis: found.slice(0, KEPT) }, ...base];
  }, [given, shelf]);

  const context = useMemo<PickerContextValue>(() => {
    const starts: number[] = [];
    const entries: EmojiEntry[] = [];
    for (const category of categories) {
      starts.push(entries.length);
      entries.push(...category.emojis);
    }
    return {
      categories,
      entries,
      starts,
      tone,
      setTone(next) {
        if (toneProp === undefined) setOwnTone(next);
        onToneChange?.(next);
      },
      choose(entry, from) {
        const emoji = withTone(entry, tone);
        const next = [emoji, ...latest.current.filter((each) => each !== emoji)].slice(0, KEPT);
        if (recentsProp === undefined) setOwnRecents(next);
        onRecentsChange?.(next);
        if (from && target.current) fly(emoji, from, target.current);
        onSelect?.({ emoji, name: entry.name });
      },
      open,
      target,
    };
  }, [categories, tone, toneProp, onToneChange, recentsProp, onRecentsChange, onSelect, open]);

  return (
    <PickerContext.Provider value={context}>
      <Popover.Root
        open={open}
        onOpenChange={(next, details) => {
          if (openProp === undefined) setOwnOpen(next);
          onOpenChange?.(next, details);
        }}
        {...props}
      >
        {children}
      </Popover.Root>
    </PickerContext.Provider>
  );
}
EmojiPickerRoot.displayName = 'EmojiPicker';

/** Sends a copy of an emoji from where it was chosen to where it is going. */
function fly(emoji: string, from: DOMRect, target: HTMLElement) {
  if (typeof target.animate !== 'function' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const to = target.getBoundingClientRect();
  const node = document.createElement('span');
  node.textContent = emoji;
  node.setAttribute('aria-hidden', 'true');
  node.style.cssText = `position:fixed;left:${from.left + from.width / 2}px;top:${from.top + from.height / 2}px;font-size:28px;line-height:1;pointer-events:none;z-index:2147483647;margin:-14px 0 0 -14px;will-change:transform`;
  document.body.append(node);
  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  // Two thirds of the way across while it is still above both ends, so it comes down into the field.
  const rise = Math.min(0, dy) - 46;
  const flight = node.animate(
    [
      { transform: 'translate(0,0) scale(1.2)', opacity: 1, easing: 'cubic-bezier(0.2,0.6,0.4,1)' },
      {
        transform: `translate(${dx * 0.42}px,${rise}px) scale(1.25)`,
        opacity: 1,
        offset: 0.42,
        easing: 'cubic-bezier(0.5,0,0.9,0.5)',
      },
      { transform: `translate(${dx}px,${dy}px) scale(0.55)`, opacity: 0.2 },
    ],
    { duration: 460 }
  );
  flight.onfinish = () => node.remove();
  flight.oncancel = () => node.remove();
}

/* -------------------------------------------------------------------------- */
/* Field, trigger and content                                                 */
/* -------------------------------------------------------------------------- */

export interface EmojiPickerFieldProps extends Omit<ComponentProps<'input'>, 'children'> {
  /** An `EmojiPicker.Trigger`, at the field's end. Without one, for a sphere already on the page, emoji fly into the field. */
  children?: ReactNode;
}

/** A line to write in with the picker's button at its end. A chosen emoji flies into it. */
function EmojiPickerField({ className, children, ...props }: EmojiPickerFieldProps) {
  const slots = pickerVariants();
  const { target } = usePicker('EmojiPicker.Field');
  // With no trigger in it, a chosen emoji flies to the end of what is written.
  const landing = useRef<HTMLSpanElement>(null);
  const bare = children === undefined || children === null;
  useEffect(() => {
    if (!bare) return;
    target.current = landing.current;
    return () => {
      target.current = null;
    };
  }, [bare, target]);
  return (
    <div data-slot="emoji-picker-field" className={slots.field({ className })}>
      <input type="text" className={slots.fieldInput()} {...props} />
      {bare ? <span ref={landing} aria-hidden="true" className="pointer-events-none size-9 shrink-0" /> : null}
      {children}
    </div>
  );
}
EmojiPickerField.displayName = 'EmojiPicker.Field';

export interface EmojiPickerTriggerProps extends Popover.Trigger.Props {
  className?: string;
}

/** The button that opens it. A face when it has nothing in it. */
function EmojiPickerTrigger({ className, children, ...props }: EmojiPickerTriggerProps) {
  const { target } = usePicker('EmojiPicker.Trigger');
  return (
    <Popover.Trigger
      ref={target as { current: HTMLButtonElement | null }}
      data-slot="emoji-picker-trigger"
      aria-label={children ? undefined : 'Choose an emoji'}
      className={pickerVariants().trigger({ className })}
      {...props}
    >
      {children ?? (
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M8.5 14.5c.8 1.2 2 1.9 3.5 1.9s2.7-.7 3.5-1.9M9 9.5v.5M15 9.5v.5" />
        </svg>
      )}
    </Popover.Trigger>
  );
}
EmojiPickerTrigger.displayName = 'EmojiPicker.Trigger';

export interface EmojiPickerContentProps extends Popover.Popup.Props {
  /** Which side of the trigger it opens on. Default `top`. */
  side?: Popover.Positioner.Props['side'];
  /** How it lines up with the trigger along that side. Default `end`. */
  align?: Popover.Positioner.Props['align'];
  /** The gap between the trigger and the picker, in pixels. Default `10`. */
  sideOffset?: number;
  /** Puts it over the trigger, middle on middle, as a `Dial` wants. Default `false`. */
  over?: boolean;
  /** Where in the document it is put. Default `document.body`. */
  container?: Popover.Portal.Props['container'];
  className?: string;
}

/** The layer the picker is in. It draws nothing of its own. */
function EmojiPickerContent({
  side = 'top',
  align = 'end',
  sideOffset = 10,
  over = false,
  container,
  className,
  ...props
}: EmojiPickerContentProps) {
  const slots = pickerVariants();
  return (
    <Popover.Portal container={container}>
      <Popover.Positioner
        side={over ? 'bottom' : side}
        align={over ? 'center' : align}
        sideOffset={over ? ({ anchor, positioner }) => -(anchor.height + positioner.height) / 2 : sideOffset}
        collisionPadding={8}
        collisionAvoidance={over ? { side: 'none', align: 'none' } : undefined}
        className={slots.positioner()}
      >
        <Popover.Popup data-slot="emoji-picker-content" className={slots.content({ className })} {...props} />
      </Popover.Positioner>
    </Popover.Portal>
  );
}
EmojiPickerContent.displayName = 'EmojiPicker.Content';

/* -------------------------------------------------------------------------- */
/* Skin tones                                                                 */
/* -------------------------------------------------------------------------- */

// What a tone looks like is a fact about the emoji and not about the theme.
const TONE_COLOURS = ['#ffc83d', '#f7dece', '#f3d2a2', '#d5ab88', '#af7e57', '#7c533e'];
const TONE_NAMES = ['No skin tone', 'Light', 'Medium-light', 'Medium', 'Medium-dark', 'Dark'];

function ToneButton({ tone, style, className }: { tone: number; style?: CSSProperties; className?: string }) {
  const picker = usePicker('EmojiPicker');
  const on = picker.tone === tone;
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      aria-label={TONE_NAMES[tone]}
      tabIndex={on ? 0 : -1}
      className={pickerVariants().toneButton({ className })}
      style={{ '--tone': TONE_COLOURS[tone], ...style } as CSSProperties}
      onClick={() => picker.setTone(tone)}
      onKeyDown={(event) => {
        const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
        if (!by) return;
        event.preventDefault();
        const next = (tone + by + 6) % 6;
        picker.setTone(next);
        (event.currentTarget.parentElement?.querySelectorAll('button')[next] as HTMLElement | undefined)?.focus();
      }}
    />
  );
}

/* -------------------------------------------------------------------------- */
/* Sphere                                                                     */
/* -------------------------------------------------------------------------- */

const SLOTS = REACH * 2 + 1;
/** Room round the sphere for what sits on its curve. */
const ORBIT = 54;
const PILL = 34;
/** How far past the first column of a category it turns, so what faces the reader is that category. */
const FACE = 2;

export interface EmojiPickerSphereProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** How wide the sphere is, in pixels, without what is round it. Default `232`. */
  size?: number;
  /** What the search says while empty. Default "Search". */
  placeholder?: string;
  /** Whether the categories are round its trailing side. Default `true`. */
  showCategories?: boolean;
  /** Whether the skin tones are round its lower corner. Default `true`. */
  showTones?: boolean;
}

/**
 * Every emoji, on a sphere. Drag it, wheel it or use the arrow keys to turn
 * it. Typing searches: the rest dim and it turns to each match.
 */
function EmojiPickerSphere({
  size = 232,
  placeholder = 'Search',
  showCategories = true,
  showTones = true,
  className,
  style,
  ...props
}: EmojiPickerSphereProps) {
  const picker = usePicker('EmojiPicker.Sphere');
  const slots = pickerVariants();
  const id = useId();
  const { entries, starts, categories } = picker;
  const count = entries.length;
  const columns = columnsFor(count);
  const radius = size / 2;
  const box = size + ORBIT * 2;
  const centre = box / 2;
  const glyph = radius * STEP * 0.64;

  const ball = useRef<HTMLDivElement>(null);
  const cells = useRef<(HTMLSpanElement | null)[]>([]);
  const chip = useRef<HTMLSpanElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [at, setAt] = useState(0);
  const [active, setActive] = useState(0);
  const [category, setCategory] = useState(0);
  const [focused, setFocused] = useState(false);
  // Nothing is marked or named until something has been pointed at, typed or moved to.
  const [touched, setTouched] = useState(false);

  const matches = useMemo(() => search(entries, query), [entries, query]);
  const matched = useMemo(() => new Set(matches), [matches]);
  const searching = query.trim() !== '';

  // The emoji used lately take a column or two, so it opens on those and what comes after them.
  const opensOn = categories[0]?.value === 'recent' ? FACE - 1 : FACE;
  /** Everything the frames read and change. None of it is rendered. */
  const motion = useRef({
    turned: opensOn - 4,
    spin: 0,
    goal: opensOn as number | null,
    tip: 0,
    tipSpeed: 0,
    tipGoal: 0 as number | null,
    pointer: null as { x: number; y: number } | null,
    drag: null as {
      id: number;
      x: number;
      y: number;
      turned: number;
      tip: number;
      moved: boolean;
      last: number;
      speed: number;
    } | null,
    lens: 0,
    hover: -1,
    shown: -1,
    chipX: 0,
    chipY: 0,
  });
  const live = useRef({
    entries,
    count,
    columns,
    radius,
    tone: picker.tone,
    matched,
    searching,
    active,
    starts,
    category,
    touched,
  });
  live.current = {
    entries,
    count,
    columns,
    radius,
    tone: picker.tone,
    matched,
    searching,
    active,
    starts,
    category,
    touched,
  };

  const mark = useCallback((index: number) => {
    setActive(index);
    setTouched(true);
  }, []);

  const turnTo = useCallback((index: number) => {
    const { column, row } = cellOf(index);
    const state = motion.current;
    state.goal = nearestColumn(column, live.current.columns, state.turned);
    // Brought most of the way to the middle, so it is seen to have been found.
    state.tipGoal = Math.max(-1.05, Math.min(1.05, (row - (ROWS - 1) / 2) * STEP * 0.86));
  }, []);

  // A search turns to its first match, and clearing it goes back to the middle.
  useEffect(() => {
    setAt(0);
    if (!query.trim()) {
      motion.current.tipGoal = 0;
      return;
    }
    const first = search(live.current.entries, query)[0];
    if (first === undefined) return;
    mark(first);
    turnTo(first);
  }, [query, turnTo, mark]);

  // The frames.
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const state = motion.current;
    if (still) {
      state.turned = state.goal ?? state.turned;
    }
    let frame = 0;
    let last = 0;
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      const seconds = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      const { entries, count, columns, radius, tone, matched, searching, starts } = live.current;

      if (!state.drag) {
        if (state.goal !== null) {
          const next = still
            ? { value: state.goal, velocity: 0 }
            : follow(state.turned, state.spin, state.goal, 70, seconds);
          state.turned = next.value;
          state.spin = next.velocity;
          if (Math.abs(state.goal - state.turned) < 0.001 && Math.abs(state.spin) < 0.01) state.goal = null;
        } else {
          state.turned += state.spin * seconds;
          state.spin *= Math.exp(-2.4 * seconds);
        }
        if (state.tipGoal !== null) {
          const next = still
            ? { value: state.tipGoal, velocity: 0 }
            : follow(state.tip, state.tipSpeed, state.tipGoal, 70, seconds);
          state.tip = next.value;
          state.tipSpeed = next.velocity;
        }
      }
      state.lens += ((state.pointer && !state.drag ? 1 : 0) - state.lens) * Math.min(1, seconds * 12);

      const base = Math.round(state.turned);
      let nearest = -1;
      let nearestAt = 22;
      let chosen: { x: number; y: number; z: number } | null = null;
      let chosenCell: HTMLElement | null = null;
      const wanted = live.current.active;
      for (let offset = -REACH; offset <= REACH; offset += 1) {
        const column = base + offset;
        const slot = wrap(column, SLOTS);
        for (let row = 0; row < ROWS; row += 1) {
          const cell = cells.current[slot * ROWS + row];
          if (!cell) continue;
          const index = indexAt(column, row, count);
          const { x, y, z } = placeOf(column, row, state.turned, state.tip);
          if (index < 0 || z < 0.1) {
            if (cell.style.visibility !== 'hidden') cell.style.visibility = 'hidden';
            continue;
          }
          if (cell.style.visibility) cell.style.visibility = '';
          const key = `${index}:${tone}:${entries[index]!.emoji}`;
          if (cell.dataset.key !== key) {
            cell.dataset.key = key;
            cell.textContent = withTone(entries[index]!, tone);
            cell.setAttribute('aria-label', entries[index]!.name);
          }
          const px = x * radius;
          const py = y * radius;
          let scale = 1;
          if (state.pointer) {
            const away = Math.hypot(px - state.pointer.x, py - state.pointer.y);
            if (away < nearestAt && z > 0.35) {
              nearestAt = away;
              nearest = index;
            }
            scale += 0.34 * Math.exp(-((away / (radius * 0.26)) ** 2)) * state.lens;
          }
          const lon = (column - state.turned) * STEP;
          const lat = (row - (ROWS - 1) / 2) * STEP;
          // It lies on the surface: turned to its place, then out to the skin. There is no perspective,
          // so what is foreshortened is the tilt of each one, as on a globe seen from far off.
          cell.style.transform = `translate(-50%,-50%) rotateX(${state.tip}rad) rotateY(${lon}rad) rotateX(${-lat}rad) translateZ(${radius}px) scale(${scale})`;
          const edge = Math.min(1, (z - 0.1) / 0.4);
          const foot =
            searching && matched.has(index) ? 1 : 1 - 0.8 * Math.min(1, Math.max(0, (y - 0.42) / 0.55)) ** 1.4;
          cell.style.opacity = String(edge * foot * (searching && !matched.has(index) ? 0.1 : 1));
          cell.setAttribute('aria-selected', index === wanted ? 'true' : 'false');
          if (index === wanted && z > 0.3 && (!chosen || z > chosen.z)) {
            chosen = { x: px, y: py, z };
            chosenCell = cell;
          }
        }
      }

      if (!state.drag && nearest >= 0 && nearest !== state.hover) {
        state.hover = nearest;
        // While searching, only what matches can be pointed at.
        if (!searching || matched.has(nearest)) mark(nearest);
      }

      const halo = chip.current;
      if (halo) {
        const show = chosen && live.current.touched;
        if (show && chosen) {
          const fresh = state.shown < 0;
          const ease = fresh || still ? 1 : Math.min(1, seconds * 26);
          state.chipX += (chosen.x - state.chipX) * ease;
          state.chipY += (chosen.y - state.chipY) * ease;
          halo.style.transform = `translate(-50%,-50%) translate(${state.chipX}px,${state.chipY}px) scale(${0.72 + 0.4 * chosen.z})`;
          halo.style.opacity = String(Math.min(1, (chosen.z - 0.3) * 4));
          state.shown = live.current.active;
        } else {
          halo.style.opacity = '0';
          state.shown = -1;
        }
      }
      const owner = input.current;
      if (owner && chosenCell && owner.getAttribute('aria-activedescendant') !== chosenCell.id) {
        owner.setAttribute('aria-activedescendant', chosenCell.id);
      }

      // The category facing the reader.
      const facing = wrap(base, columns) * ROWS;
      let current = 0;
      for (let index = 0; index < starts.length; index += 1) if (starts[index]! <= facing + ROWS - 1) current = index;
      if (current !== live.current.category) setCategory(current);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);

  // A wheel turns it, and the page behind does not scroll.
  useEffect(() => {
    const node = ball.current;
    if (!node) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const by = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      const state = motion.current;
      state.goal = null;
      state.turned += by * 0.011;
      state.spin = Math.max(-14, Math.min(14, by * 0.12));
    };
    node.addEventListener('wheel', onWheel, { passive: false });
    return () => node.removeEventListener('wheel', onWheel);
  }, []);

  const fromMiddle = (event: { clientX: number; clientY: number }) => {
    const rect = ball.current!.getBoundingClientRect();
    return { x: event.clientX - rect.left - rect.width / 2, y: event.clientY - rect.top - rect.height / 2 };
  };

  const pick = (index: number) => {
    const entry = entries[index];
    if (!entry) return;
    const { chipX, chipY } = motion.current;
    const rect = ball.current?.getBoundingClientRect();
    const from = rect
      ? new DOMRect(rect.left + rect.width / 2 + chipX - 14, rect.top + rect.height / 2 + chipY - 14, 28, 28)
      : undefined;
    picker.choose(entry, from);
  };

  const step = (by: number) => {
    if (matches.length === 0) return;
    const next = (at + by + matches.length) % matches.length;
    setAt(next);
    mark(matches[next]!);
    turnTo(matches[next]!);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      if (!searching || matches.length > 0) pick(active);
      return;
    }
    if (event.key === 'Escape' && query) {
      // The first Escape clears the search, and the next one closes the picker.
      event.preventDefault();
      event.stopPropagation();
      setQuery('');
      return;
    }
    if (searching) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        step(event.key === 'ArrowDown' ? 1 : -1);
      }
      return;
    }
    const { column, row } = cellOf(active);
    const to = {
      ArrowLeft: [column - 1, row],
      ArrowRight: [column + 1, row],
      ArrowUp: [column, row - 1],
      ArrowDown: [column, row + 1],
    }[event.key];
    if (!to) return;
    event.preventDefault();
    if (to[1]! < 0 || to[1]! >= ROWS) return;
    const next = indexAt(to[0]!, to[1]!, count);
    if (next < 0) return;
    motion.current.pointer = null;
    motion.current.hover = -1;
    mark(next);
    turnTo(next);
  };

  /* The search, bent round the sphere. */
  const pillRadius = radius + 28;
  const degrees = (pixels: number) => (pixels / pillRadius) * (180 / Math.PI);
  const typed = useRef<SVGTextElement>(null);
  const tail = useRef<SVGTextElement>(null);
  const [widths, setWidths] = useState({ text: 46, tail: 0, caret: 0 });
  const tally = searching ? (matches.length === 0 ? 'None' : `${at + 1} of ${matches.length}`) : '';
  const measure = useCallback(() => {
    const node = typed.current;
    const caret = input.current?.selectionStart ?? 0;
    const length = node?.getComputedTextLength() ?? 46;
    const chars = node?.getNumberOfChars() ?? 0;
    setWidths((was) => {
      const next = {
        text: length,
        tail: tail.current?.getComputedTextLength() ?? 0,
        caret: query && node && caret > 0 && chars > 0 ? node.getSubStringLength(0, Math.min(caret, chars)) : 0,
      };
      return was.text === next.text && was.tail === next.tail && was.caret === next.caret ? was : next;
    });
  }, [query]);
  useIsomorphicLayoutEffect(measure, [measure, tally]);

  const inset = 25;
  const length = inset + widths.text + (tally ? widths.tail + 8 : 0) + 6;
  const from = 225 - degrees(length) / 2;
  const to = 225 + degrees(length) / 2;
  const searchIcon = onCircle(centre, pillRadius, from + degrees(5));
  const caretAt = from + degrees(inset + widths.caret + 1);
  const caretIn = onCircle(centre, pillRadius - 9, caretAt);
  const caretOut = onCircle(centre, pillRadius + 9, caretAt);
  const pillMiddle = onCircle(centre, pillRadius, 225);
  const current = entries[active];

  return (
    <div
      data-slot="emoji-picker-sphere"
      className={slots.sphere({ className })}
      style={{ width: box, height: box, ...style }}
      {...props}
    >
      <div
        ref={ball}
        id={`${id}-list`}
        role="listbox"
        aria-label="Emoji"
        className={slots.ball()}
        style={{ left: ORBIT, top: ORBIT, width: size, height: size }}
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          event.preventDefault();
          event.currentTarget.setPointerCapture(event.pointerId);
          const state = motion.current;
          state.pointer = fromMiddle(event);
          state.drag = {
            id: event.pointerId,
            x: event.clientX,
            y: event.clientY,
            turned: state.turned,
            tip: state.tip,
            moved: false,
            last: event.timeStamp,
            speed: 0,
          };
        }}
        onPointerMove={(event) => {
          const state = motion.current;
          state.pointer = fromMiddle(event);
          const drag = state.drag;
          if (!drag) return;
          const dx = event.clientX - drag.x;
          const dy = event.clientY - drag.y;
          if (!drag.moved && Math.hypot(dx, dy) < 4) return;
          drag.moved = true;
          state.goal = null;
          state.tipGoal = null;
          const before = state.turned;
          state.turned = drag.turned - dx / (radius * STEP);
          state.tip = Math.max(-0.75, Math.min(0.75, drag.tip - dy / radius));
          const seconds = Math.max(0.004, (event.timeStamp - drag.last) / 1000);
          drag.last = event.timeStamp;
          drag.speed = drag.speed * 0.6 + ((state.turned - before) / seconds) * 0.4;
        }}
        onPointerUp={(event) => {
          const state = motion.current;
          const drag = state.drag;
          state.drag = null;
          if (!drag) return;
          if (drag.moved) {
            // A hand that has stopped before letting go throws nothing.
            const idle = event.timeStamp - drag.last > 80;
            state.spin = idle ? 0 : Math.max(-16, Math.min(16, drag.speed));
            state.tipSpeed = 0;
          } else {
            // The cell under the press, which on touch was not hovered first.
            const p = fromMiddle(event);
            let best = -1;
            let bestAt = 24;
            const base = Math.round(state.turned);
            for (let offset = -REACH; offset <= REACH; offset += 1) {
              for (let row = 0; row < ROWS; row += 1) {
                const place = placeOf(base + offset, row, state.turned, state.tip);
                const index = indexAt(base + offset, row, count);
                if (index < 0 || place.z < 0.3 || (searching && !matched.has(index))) continue;
                const away = Math.hypot(place.x * radius - p.x, place.y * radius - p.y);
                if (away < bestAt) {
                  bestAt = away;
                  best = index;
                }
              }
            }
            if (best >= 0) {
              state.chipX = p.x;
              state.chipY = p.y;
              mark(best);
              pick(best);
            }
          }
          if (event.pointerType !== 'mouse') state.pointer = null;
          input.current?.focus({ preventScroll: true });
        }}
        onPointerCancel={() => {
          motion.current.drag = null;
        }}
        onPointerLeave={() => {
          motion.current.pointer = null;
          motion.current.hover = -1;
        }}
      >
        <span
          ref={chip}
          aria-hidden="true"
          data-ring={searching ? '' : undefined}
          className={slots.chip()}
          style={{ width: glyph * 1.65, height: glyph * 1.65 }}
        />
        {Array.from({ length: SLOTS * ROWS }, (_, index) => (
          <span
            key={index}
            id={`${id}-${index}`}
            role="option"
            aria-selected="false"
            ref={(node) => {
              cells.current[index] = node;
            }}
            className={slots.cell()}
            style={{ fontSize: glyph, visibility: 'hidden' }}
          />
        ))}
      </div>

      <svg
        aria-hidden="true"
        width={box}
        height={box}
        viewBox={`0 0 ${box} ${box}`}
        className="pointer-events-none absolute inset-0"
      >
        <defs>
          <path id={`${id}-search`} d={arcPath(centre, pillRadius, from, Math.min(from + 175, 360))} />
          <path id={`${id}-name`} d={arcPath(centre, radius + 26, 150, 30, true)} />
        </defs>
        <path
          d={arcPath(centre, pillRadius, from, to)}
          fill="none"
          strokeWidth={PILL + 3}
          strokeLinecap="round"
          className={focused ? 'stroke-info' : 'stroke-border'}
        />
        <path
          d={arcPath(centre, pillRadius, from, to)}
          fill="none"
          strokeWidth={PILL}
          strokeLinecap="round"
          className="stroke-popover"
        />
        <g
          transform={`translate(${searchIcon.x} ${searchIcon.y}) rotate(${from + 90 + degrees(5)})`}
          fill="none"
          strokeWidth="1.75"
          strokeLinecap="round"
          className="stroke-muted-foreground"
        >
          <circle cx="-1" cy="-1" r="5" />
          <path d="m2.7 2.7 3.6 3.6" />
        </g>
        <text ref={typed} dominantBaseline="central" className={query ? slots.arcText() : slots.arcHint()}>
          <textPath href={`#${id}-search`} startOffset={inset}>
            {query || placeholder}
          </textPath>
        </text>
        {tally ? (
          <text ref={tail} dominantBaseline="central" className={slots.arcHint()}>
            <textPath href={`#${id}-search`} startOffset={inset + widths.text + 8}>
              {tally}
            </textPath>
          </text>
        ) : null}
        {focused ? (
          <line
            x1={caretIn.x}
            y1={caretIn.y}
            x2={caretOut.x}
            y2={caretOut.y}
            strokeWidth="1.75"
            strokeLinecap="round"
            className="stroke-info"
          >
            <animate attributeName="opacity" values="1;1;0;0" dur="1.1s" repeatCount="indefinite" />
          </line>
        ) : null}
        <text dominantBaseline="central" textAnchor="middle" className={slots.arcName()}>
          <textPath href={`#${id}-name`} startOffset="50%">
            {current && touched && !(searching && matches.length === 0) ? shorten(current.name) : ''}
          </textPath>
        </text>
      </svg>

      <input
        ref={input}
        type="text"
        role="combobox"
        aria-expanded="true"
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        aria-label={placeholder}
        autoComplete="off"
        spellCheck={false}
        value={query}
        maxLength={16}
        onChange={(event) => setQuery(event.target.value)}
        onSelect={measure}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onKeyDown={onKeyDown}
        className={slots.arcInput()}
        style={{
          left: pillMiddle.x,
          top: pillMiddle.y,
          width: length + PILL,
          height: PILL + 8,
          transform: 'translate(-50%,-50%) rotate(-45deg)',
        }}
      />
      <span role="status" className="sr-only">
        {searching && matches.length === 0 ? 'No emoji match' : current?.name}
      </span>

      {showCategories ? (
        <div role="toolbar" aria-label="Categories" aria-orientation="vertical">
          {categories.map((each, index) => {
            const spread = Math.min(112, categories.length * 13);
            const angle = categories.length > 1 ? -spread / 2 + (spread / (categories.length - 1)) * index : 0;
            const p = onCircle(centre, radius + 32, angle);
            return (
              <button
                key={each.value}
                type="button"
                aria-pressed={index === category}
                aria-label={each.label}
                title={each.label}
                className={slots.dialButton()}
                style={{ left: p.x, top: p.y }}
                onClick={() => {
                  setQuery('');
                  setActive(starts[index]!);
                  setTouched(false);
                  motion.current.goal = nearestColumn(
                    cellOf(starts[index]!).column + FACE,
                    columns,
                    motion.current.turned
                  );
                  motion.current.tipGoal = 0;
                }}
              >
                {each.icon}
              </button>
            );
          })}
        </div>
      ) : null}

      {showTones ? (
        <div role="radiogroup" aria-label="Skin tone">
          {TONE_COLOURS.map((_, tone) => {
            const p = onCircle(centre, radius + 26, 178 - tone * 8.5);
            return <ToneButton key={tone} tone={tone} style={{ left: p.x, top: p.y }} />;
          })}
        </div>
      ) : null}
    </div>
  );
}
EmojiPickerSphere.displayName = 'EmojiPicker.Sphere';

/** As much of a name as the curve under the sphere has room for. */
const shorten = (name: string) => (name.length > 24 ? `${name.slice(0, 23).trimEnd()}…` : name);

/* -------------------------------------------------------------------------- */
/* Fan                                                                        */
/* -------------------------------------------------------------------------- */

/** Rings of emoji, from the rim in, as shares of the rim's radius. */
const RINGS = [1, 0.785, 0.58];
const FAN_STEP = (13.5 * Math.PI) / 180;
/** Columns drawn each side of the one at the top. */
const FAN_REACH = 7;
const FAN_SLOTS = FAN_REACH * 2 + 1;

export interface EmojiPickerFanProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** How wide it is, in pixels. It is a little over half as tall. Default `344`. */
  size?: number;
  /** What the search says while empty. Default "Search". */
  placeholder?: string;
}

/**
 * Half a wheel of emoji, in three rings, rising out of a search bar. Drag it
 * round like a dial. Typing leaves only what matches on it.
 */
function EmojiPickerFan({ size = 344, placeholder = 'Search', className, ...props }: EmojiPickerFanProps) {
  const picker = usePicker('EmojiPicker.Fan');
  const slots = pickerVariants();
  const id = useId();
  const { entries, starts, categories, tone } = picker;
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(-1);
  const [category, setCategory] = useState(0);
  const searching = query.trim() !== '';
  const list = useMemo(
    () => (searching ? search(entries, query) : entries.map((_, index) => index)),
    [searching, query, entries]
  );
  const count = list.length;
  const columns = Math.max(1, Math.ceil(count / RINGS.length));
  // A few matches stand once, in the middle. Only a list too long to see whole comes round again.
  const wraps = columns > FAN_SLOTS;

  const rim = size / 2 - 26;
  const centre = size / 2;
  const hub = rim * 0.27;
  const height = centre;

  const arch = useRef<HTMLDivElement>(null);
  const cells = useRef<(HTMLSpanElement | null)[]>([]);
  const chip = useRef<HTMLSpanElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const motion = useRef({
    turned: 4,
    spin: 0,
    goal: (FAN_REACH - 1) as number | null,
    pointer: null as { x: number; y: number } | null,
    drag: null as { angle: number; turned: number; moved: boolean; last: number; speed: number } | null,
    hover: -1,
  });

  /** The place in `list` at a column and ring, or -1. */
  const placeAt = useCallback(
    (column: number, ring: number) => {
      const at = wraps ? wrap(column, columns) : column;
      if (at < 0 || at >= columns) return -1;
      const index = at * RINGS.length + ring;
      return index < count ? index : -1;
    },
    [wraps, columns, count]
  );
  const live = useRef({ list, entries, tone, active, placeAt, starts, category, searching, rim, centre });
  live.current = { list, entries, tone, active, placeAt, starts, category, searching, rim, centre };

  // A search stands its matches in the middle, and clearing it goes back to the start.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const state = motion.current;
    if (searching) {
      state.goal = wraps ? FAN_REACH - 1 : (columns - 1) / 2;
      state.turned = state.goal - 1.5;
      setActive(list[0] ?? -1);
    } else {
      state.goal = FAN_REACH - 1;
      state.turned = state.goal - 1.5;
      setActive(-1);
    }
  }, [list, searching, wraps, columns]);

  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const state = motion.current;
    let frame = 0;
    let last = 0;
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      const seconds = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      const { list, entries, tone, active, placeAt, starts, searching, rim, centre } = live.current;
      if (!state.drag) {
        if (state.goal !== null) {
          const next = still
            ? { value: state.goal, velocity: 0 }
            : follow(state.turned, state.spin, state.goal, 80, seconds);
          state.turned = next.value;
          state.spin = next.velocity;
          if (Math.abs(state.goal - state.turned) < 0.001 && Math.abs(state.spin) < 0.01) state.goal = null;
        } else {
          state.turned += state.spin * seconds;
          state.spin *= Math.exp(-2.6 * seconds);
        }
      }
      const base = Math.round(state.turned);
      let nearest = -1;
      let nearestAt = 22;
      let marked: { x: number; y: number; size: number; show: number } | null = null;
      for (let offset = -FAN_REACH; offset <= FAN_REACH; offset += 1) {
        const column = base + offset;
        const slot = wrap(column, FAN_SLOTS);
        const angle = (column - state.turned) * FAN_STEP;
        // Out of sight at the ends, where it goes into the bar.
        const show = Math.min(1, Math.max(0, (1.56 - Math.abs(angle)) / 0.3));
        for (let ring = 0; ring < RINGS.length; ring += 1) {
          const cell = cells.current[slot * RINGS.length + ring];
          if (!cell) continue;
          const place = placeAt(column, ring);
          if (place < 0 || show <= 0) {
            if (cell.style.visibility !== 'hidden') cell.style.visibility = 'hidden';
            continue;
          }
          if (cell.style.visibility) cell.style.visibility = '';
          const index = list[place]!;
          const entry = entries[index]!;
          const key = `${index}:${tone}:${entry.emoji}`;
          if (cell.dataset.key !== key) {
            cell.dataset.key = key;
            cell.textContent = withTone(entry, tone);
            cell.setAttribute('aria-label', entry.name);
          }
          const radius = rim * RINGS[ring]!;
          const x = centre + Math.sin(angle) * radius;
          const y = centre - Math.cos(angle) * radius;
          const glyph = radius * FAN_STEP * 0.66;
          let scale = 1;
          if (state.pointer && !state.drag) {
            const away = Math.hypot(x - state.pointer.x, y - state.pointer.y);
            if (away < nearestAt && show > 0.4) {
              nearestAt = away;
              nearest = index;
            }
            scale += 0.3 * Math.exp(-((away / 26) ** 2));
          }
          cell.style.fontSize = `${glyph}px`;
          cell.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${angle}rad) scale(${scale})`;
          cell.style.opacity = String(show);
          cell.setAttribute('aria-selected', index === active ? 'true' : 'false');
          if (index === active) marked = { x, y, size: glyph * 1.62, show };
          if (index === active && input.current?.getAttribute('aria-activedescendant') !== cell.id) {
            input.current?.setAttribute('aria-activedescendant', cell.id);
          }
        }
      }
      if (!state.drag && nearest >= 0 && nearest !== state.hover) {
        state.hover = nearest;
        setActive(nearest);
      }
      const halo = chip.current;
      if (halo) {
        halo.style.opacity = marked ? String(marked.show) : '0';
        if (marked) {
          halo.style.width = halo.style.height = `${marked.size}px`;
          halo.style.transform = `translate(${marked.x}px,${marked.y}px) translate(-50%,-50%)`;
        }
      }
      if (!searching) {
        const top = placeAt(base - Math.round(FAN_REACH * 0.6), 0);
        let current = 0;
        for (let index = 0; index < starts.length; index += 1)
          if (starts[index]! <= top + RINGS.length - 1) current = index;
        if (top >= 0 && current !== live.current.category) setCategory(current);
      }
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const node = arch.current;
    if (!node) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const by = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      motion.current.goal = null;
      motion.current.turned += by * 0.014;
      motion.current.spin = Math.max(-16, Math.min(16, by * 0.14));
    };
    node.addEventListener('wheel', onWheel, { passive: false });
    return () => node.removeEventListener('wheel', onWheel);
  }, []);

  const within = (event: { clientX: number; clientY: number }) => {
    const rect = arch.current!.getBoundingClientRect();
    // Measured as laid out, so it holds while the picker is still growing in.
    const scale = rect.width / size || 1;
    return { x: (event.clientX - rect.left) / scale, y: (event.clientY - rect.top) / scale };
  };
  const angleOf = (point: { x: number; y: number }) => Math.atan2(point.x - centre, centre - point.y);

  const pick = (index: number) => {
    const entry = entries[index];
    if (!entry) return;
    const cell = cells.current.find(
      (each) => each?.dataset.key?.startsWith(`${index}:`) && each.style.visibility === ''
    );
    picker.choose(entry, cell?.getBoundingClientRect());
  };

  const moveTo = (place: number) => {
    const index = list[place];
    if (index === undefined) return;
    motion.current.pointer = null;
    setActive(index);
    const column = Math.floor(place / RINGS.length);
    const state = motion.current;
    const near = wraps ? nearestColumn(column, columns, state.turned) : column;
    // Turned only when it would otherwise be out near an end.
    if (wraps && Math.abs(near - state.turned) > 4) state.goal = near;
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      if (active >= 0) pick(active);
      return;
    }
    if (event.key === 'Escape' && query) {
      event.preventDefault();
      event.stopPropagation();
      setQuery('');
      return;
    }
    const by = {
      ArrowRight: RINGS.length,
      ArrowLeft: -RINGS.length,
      ArrowUp: -1,
      ArrowDown: 1,
    }[event.key];
    if (!by || (query && Math.abs(by) > 1 && event.currentTarget.selectionStart !== query.length)) return;
    event.preventDefault();
    const at = list.indexOf(active);
    const from = at < 0 ? (wraps ? wrap(Math.round(motion.current.turned), columns) : 0) * RINGS.length : at;
    const next = at < 0 ? from : wraps ? wrap(from + by, count) : Math.min(count - 1, Math.max(0, from + by));
    moveTo(next);
  };

  const current = active >= 0 ? entries[active] : undefined;
  return (
    <div data-slot="emoji-picker-fan" className={slots.fan({ className })} {...props}>
      <div
        ref={arch}
        id={`${id}-list`}
        role="listbox"
        aria-label="Emoji"
        className={slots.fanArch()}
        style={{ width: size, height }}
        onPointerDown={(event) => {
          if (event.button !== 0 || (event.target as HTMLElement).closest('button')) return;
          event.preventDefault();
          event.currentTarget.setPointerCapture(event.pointerId);
          const point = within(event);
          motion.current.pointer = point;
          motion.current.drag = {
            angle: angleOf(point),
            turned: motion.current.turned,
            moved: false,
            last: event.timeStamp,
            speed: 0,
          };
        }}
        onPointerMove={(event) => {
          const state = motion.current;
          const point = within(event);
          state.pointer = point;
          const drag = state.drag;
          if (!drag) return;
          const by = angleOf(point) - drag.angle;
          if (!drag.moved && Math.abs(by) < 0.03) return;
          drag.moved = true;
          state.goal = null;
          const before = state.turned;
          state.turned = drag.turned - by / FAN_STEP;
          const seconds = Math.max(0.004, (event.timeStamp - drag.last) / 1000);
          drag.last = event.timeStamp;
          drag.speed = drag.speed * 0.6 + ((state.turned - before) / seconds) * 0.4;
        }}
        onPointerUp={(event) => {
          const state = motion.current;
          const drag = state.drag;
          state.drag = null;
          if (!drag) return;
          if (drag.moved) {
            state.spin = event.timeStamp - drag.last > 80 ? 0 : Math.max(-18, Math.min(18, drag.speed));
            // A short list has ends, and comes back to the middle.
            if (!wraps) state.goal = (columns - 1) / 2;
          } else {
            const point = within(event);
            let best = -1;
            let bestAt = 24;
            const base = Math.round(state.turned);
            for (let offset = -FAN_REACH; offset <= FAN_REACH; offset += 1) {
              for (let ring = 0; ring < RINGS.length; ring += 1) {
                const place = placeAt(base + offset, ring);
                if (place < 0) continue;
                const angle = (base + offset - state.turned) * FAN_STEP;
                const radius = rim * RINGS[ring]!;
                const away = Math.hypot(
                  centre + Math.sin(angle) * radius - point.x,
                  centre - Math.cos(angle) * radius - point.y
                );
                if (away < bestAt) {
                  bestAt = away;
                  best = list[place]!;
                }
              }
            }
            if (best >= 0) {
              setActive(best);
              pick(best);
            }
          }
          if (event.pointerType !== 'mouse') state.pointer = null;
          input.current?.focus({ preventScroll: true });
        }}
        onPointerCancel={() => {
          motion.current.drag = null;
        }}
        onPointerLeave={() => {
          motion.current.pointer = null;
          motion.current.hover = -1;
        }}
      >
        <span aria-hidden="true" className={slots.fanSkin()} />
        <span
          aria-hidden="true"
          className={slots.fanHub()}
          style={{ left: centre - hub, top: centre - hub, width: hub * 2, height: hub * 2 }}
        />
        <span
          aria-hidden="true"
          className={slots.fanHubGlyph()}
          style={{ left: centre, bottom: hub * 0.18, fontSize: hub * 0.62 }}
        >
          {current ? withTone(current, tone) : ''}
        </span>
        <span ref={chip} aria-hidden="true" className={slots.fanChip()} />
        {Array.from({ length: FAN_SLOTS * RINGS.length }, (_, index) => (
          <span
            key={index}
            id={`${id}-${index}`}
            role="option"
            aria-selected="false"
            ref={(node) => {
              cells.current[index] = node;
            }}
            className={slots.fanCell()}
            style={{ visibility: 'hidden' }}
          />
        ))}
        {categories.map((each, index) => {
          const spread = 148;
          const angle = categories.length > 1 ? -spread / 2 + (spread / (categories.length - 1)) * index : 0;
          const p = onCircle(centre, rim * 0.4, angle - 90);
          return (
            <button
              key={each.value}
              type="button"
              aria-pressed={!searching && index === category}
              aria-label={each.label}
              title={each.label}
              className={slots.fanTab()}
              style={{ left: p.x, top: p.y }}
              onClick={() => {
                setQuery('');
                const column = Math.floor(starts[index]! / RINGS.length) + Math.round(FAN_REACH * 0.6);
                // After the search has been cleared and the whole list is back on the wheel.
                requestAnimationFrame(() => {
                  const state = motion.current;
                  state.goal = nearestColumn(column, Math.ceil(entries.length / RINGS.length), state.turned);
                });
              }}
            >
              {each.icon}
            </button>
          );
        })}
      </div>
      <div className={slots.fanBar()} style={{ width: size }}>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          ref={input}
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-label={placeholder}
          autoComplete="off"
          spellCheck={false}
          placeholder={placeholder}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={onKeyDown}
          className={slots.panelInput()}
        />
        <span role="status" className={slots.fanNote()}>
          {searching && count === 0 ? 'None match' : (current?.name ?? '')}
        </span>
        <button
          type="button"
          aria-label={`Skin tone: ${TONE_NAMES[tone]}`}
          title={TONE_NAMES[tone]}
          className={slots.fanTone()}
          onClick={() => picker.setTone((tone + 1) % 6)}
        >
          {withTone({ emoji: '✋', name: '', tones: true }, tone)}
        </button>
      </div>
    </div>
  );
}
EmojiPickerFan.displayName = 'EmojiPicker.Fan';

/* -------------------------------------------------------------------------- */
/* Panel                                                                      */
/* -------------------------------------------------------------------------- */

const ACROSS = 8;

export interface EmojiPickerPanelProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** What the search says while empty. Default "Search emoji…". */
  placeholder?: string;
  /** What the list says when nothing matches. Default "No emoji match". */
  emptyText?: ReactNode;
}

/** A grid under category headings, with a search, a row of categories and the name of the one pointed at. */
function EmojiPickerPanel({
  placeholder = 'Search emoji…',
  emptyText = 'No emoji match',
  className,
  ...props
}: EmojiPickerPanelProps) {
  const picker = usePicker('EmojiPicker.Panel');
  const slots = pickerVariants();
  const { entries, starts, categories, tone } = picker;
  const id = useId();
  const list = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [category, setCategory] = useState(0);
  const matches = useMemo(() => search(entries, query), [entries, query]);
  const searching = query.trim() !== '';
  const sections = useMemo(
    () =>
      searching
        ? [{ value: 'found', label: matches.length === 1 ? '1 found' : `${matches.length} found`, indexes: matches }]
        : categories.map((each, index) => ({
            value: each.value,
            label: each.label,
            indexes: each.emojis.map((_, place) => starts[index]! + place),
          })),
    [searching, matches, categories, starts]
  );
  useEffect(() => {
    setActive(searching ? (matches[0] ?? -1) : 0);
    list.current?.scrollTo({ top: 0 });
  }, [searching, matches]);

  const cellAt = (index: number) => list.current?.querySelector<HTMLElement>(`[data-index="${index}"]`);

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && entries[active]) {
      event.preventDefault();
      picker.choose(entries[active]!, cellAt(active)?.getBoundingClientRect());
      return;
    }
    const by = { ArrowDown: ACROSS, ArrowUp: -ACROSS, ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!by || (query && Math.abs(by) === 1 && event.currentTarget.selectionStart !== query.length)) return;
    event.preventDefault();
    const order = sections.flatMap((section) => section.indexes);
    const from = order.indexOf(active);
    const next = order[Math.min(order.length - 1, Math.max(0, from + by))];
    if (next === undefined) return;
    setActive(next);
    requestAnimationFrame(() => cellAt(next)?.scrollIntoView({ block: 'nearest' }));
  };

  const current = entries[active];
  return (
    <div data-slot="emoji-picker-panel" className={slots.panel({ className })} {...props}>
      <div className={slots.panelSearch()}>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls={`${id}-list`}
          aria-activedescendant={current ? `${id}-${active}` : undefined}
          aria-label={placeholder}
          autoComplete="off"
          spellCheck={false}
          placeholder={placeholder}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={onKeyDown}
          className={slots.panelInput()}
        />
      </div>
      <div
        ref={list}
        id={`${id}-list`}
        role="listbox"
        aria-label="Emoji"
        className={slots.panelList()}
        onScroll={(event) => {
          if (searching) return;
          const box = event.currentTarget.getBoundingClientRect().top + 8;
          let shown = 0;
          event.currentTarget.querySelectorAll('section').forEach((section, index) => {
            if (section.getBoundingClientRect().top <= box + 24) shown = index;
          });
          setCategory(shown);
        }}
        onPointerOver={(event) => {
          const cell = (event.target as HTMLElement).closest<HTMLElement>('[data-index]');
          if (cell) setActive(Number(cell.dataset.index));
        }}
        onClick={(event) => {
          const cell = (event.target as HTMLElement).closest<HTMLElement>('[data-index]');
          const entry = cell ? entries[Number(cell.dataset.index)] : undefined;
          if (entry) picker.choose(entry, cell!.getBoundingClientRect());
        }}
      >
        {searching && matches.length === 0 ? <div className={slots.panelEmpty()}>{emptyText}</div> : null}
        {sections.map((section) => (
          <section key={section.value} aria-label={section.label} className={slots.panelSection()}>
            <div className={slots.panelHeading()}>{section.label}</div>
            <div role="group" aria-label={section.label} className={slots.panelGrid()}>
              {section.indexes.map((index) => (
                <span
                  key={index}
                  id={`${id}-${index}`}
                  role="option"
                  aria-selected={index === active}
                  aria-label={entries[index]!.name}
                  data-index={index}
                  data-active={index === active ? '' : undefined}
                  className={slots.panelCell()}
                >
                  {withTone(entries[index]!, tone)}
                </span>
              ))}
            </div>
          </section>
        ))}
      </div>
      <div role="toolbar" aria-label="Categories" className={slots.panelTabs()}>
        {categories.map((each, index) => (
          <button
            key={each.value}
            type="button"
            aria-label={each.label}
            title={each.label}
            aria-pressed={!searching && index === category}
            className={slots.panelTab()}
            onClick={() => {
              setQuery('');
              requestAnimationFrame(() => {
                const section = list.current?.querySelectorAll('section')[index];
                section?.scrollIntoView({ block: 'start' });
                setCategory(index);
              });
            }}
          >
            {each.icon}
          </button>
        ))}
      </div>
      <div className={slots.preview()}>
        <span aria-hidden="true" className={slots.previewGlyph()}>
          {current ? withTone(current, tone) : ''}
        </span>
        <span className={slots.previewName()}>{current?.name}</span>
        <div role="radiogroup" aria-label="Skin tone" className={slots.tones()}>
          {TONE_COLOURS.map((_, each) => (
            <ToneButton key={each} tone={each} className="relative translate-x-0 translate-y-0" />
          ))}
        </div>
      </div>
    </div>
  );
}
EmojiPickerPanel.displayName = 'EmojiPicker.Panel';

/* -------------------------------------------------------------------------- */
/* Reactions                                                                  */
/* -------------------------------------------------------------------------- */

/** The entry for an emoji, or one made from it when the picker's own list does not have it. */
const entryFor = (entries: readonly EmojiEntry[], emoji: string): EmojiEntry =>
  entries.find((entry) => entry.emoji === emoji) ?? { emoji, name: emoji };

export interface EmojiPickerReactionsProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** The usual few. Default `👍 ❤️ 😂 🎉 😮`. */
  emojis?: readonly string[];
  /** Which are on, drawn as pressed. */
  value?: readonly string[];
  /** An `EmojiPicker.Trigger` for the rest, after a rule. */
  children?: ReactNode;
}

const USUAL = ['👍', '❤️', '😂', '🎉', '😮'];

/** A row of the usual few, each growing as the pointer nears it, with a way to the rest at its end. */
function EmojiPickerReactions({
  emojis = USUAL,
  value = [],
  className,
  children,
  ...props
}: EmojiPickerReactionsProps) {
  const picker = usePicker('EmojiPicker.Reactions');
  const slots = pickerVariants();
  const [over, setOver] = useState<number | null>(null);
  return (
    <div
      role="toolbar"
      aria-label="Reactions"
      data-slot="emoji-picker-reactions"
      className={slots.reactions({ className })}
      onPointerLeave={() => setOver(null)}
      {...props}
    >
      {emojis.map((emoji, index) => {
        const entry = entryFor(picker.entries, emoji);
        const away = over === null ? 9 : Math.abs(over - index);
        const grow = away === 0 ? 1.45 : away === 1 ? 1.14 : 1;
        return (
          <button
            key={emoji}
            type="button"
            aria-label={entry.name}
            aria-pressed={value.includes(emoji)}
            className={slots.reaction()}
            style={{ scale: String(grow), translate: `0 ${away === 0 ? -4 : 0}px`, zIndex: away === 0 ? 1 : 0 }}
            onPointerEnter={(event) => event.pointerType === 'mouse' && setOver(index)}
            onFocus={(event) => event.currentTarget.matches(':focus-visible') && setOver(index)}
            onBlur={() => setOver(null)}
            onClick={() => picker.choose(entry)}
          >
            {withTone(entry, picker.tone)}
          </button>
        );
      })}
      {children ? (
        <>
          <span aria-hidden="true" className={slots.reactionSeparator()} />
          {children}
        </>
      ) : null}
    </div>
  );
}
EmojiPickerReactions.displayName = 'EmojiPicker.Reactions';

/* -------------------------------------------------------------------------- */
/* Dial                                                                       */
/* -------------------------------------------------------------------------- */

export interface EmojiPickerDialProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** The emoji in the ring, from the top round clockwise. Six to ten read best. */
  emojis: readonly string[];
  /** The ring's width, in pixels. Default `216`. */
  size?: number;
  /** What its middle says before one is pointed at. Default "Pick one". */
  hint?: ReactNode;
}

/**
 * A few emoji in a ring. Which one is chosen by the pointer's direction from
 * the middle, so nothing has to be aimed at. Put it in a `Content` with `over`.
 */
function EmojiPickerDial({ emojis, size = 216, hint = 'Pick one', className, style, ...props }: EmojiPickerDialProps) {
  const picker = usePicker('EmojiPicker.Dial');
  const slots = pickerVariants();
  const [active, setActive] = useState<number | null>(null);
  const self = useRef<HTMLDivElement>(null);
  const centre = size / 2;
  const reach = size / 2 - 32;
  const each = 360 / Math.max(1, emojis.length);
  const entries = emojis.map((emoji) => entryFor(picker.entries, emoji));
  const id = useId();

  useEffect(() => {
    self.current?.focus({ preventScroll: true });
  }, []);

  const pick = (index: number) => {
    const entry = entries[index];
    const node = self.current?.querySelectorAll<HTMLElement>('[role=option]')[index];
    if (entry) picker.choose(entry, node?.getBoundingClientRect());
  };
  const direction = (event: { clientX: number; clientY: number }) => {
    const rect = self.current!.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    if (Math.hypot(x, y) < 34) return null;
    const angle = (Math.atan2(y, x) * 180) / Math.PI + 90;
    return Math.round((((angle % 360) + 360) % 360) / each) % emojis.length;
  };
  const middle = active === null ? 0 : active * each - 90;

  return (
    <div
      ref={self}
      role="listbox"
      tabIndex={0}
      aria-label="Emoji"
      aria-activedescendant={active === null ? undefined : `${id}-${active}`}
      data-slot="emoji-picker-dial"
      className={slots.dial({ className })}
      style={{ width: size, height: size, ...style }}
      onPointerMove={(event) => setActive(direction(event))}
      onPointerLeave={() => setActive(null)}
      onPointerUp={(event) => {
        const index = direction(event);
        if (index !== null) pick(index);
      }}
      onKeyDown={(event) => {
        const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
        if (by) {
          event.preventDefault();
          setActive(((active ?? (by > 0 ? -1 : 0)) + by + emojis.length) % emojis.length);
        } else if ((event.key === 'Enter' || event.key === ' ') && active !== null) {
          event.preventDefault();
          pick(active);
        }
      }}
      {...props}
    >
      <span aria-hidden="true" className={slots.dialDisc()} />
      {active === null ? null : (
        <svg aria-hidden="true" viewBox={`0 0 ${size} ${size}`} className={slots.dialWedge()}>
          <path
            d={`${arcPath(centre, reach, middle - each / 2 + 4, middle + each / 2 - 4)}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="46"
            strokeLinecap="round"
          />
        </svg>
      )}
      {entries.map((entry, index) => {
        const p = onCircle(0, reach, index * each - 90);
        return (
          <span
            key={entry.emoji}
            id={`${id}-${index}`}
            role="option"
            aria-selected={index === active}
            aria-label={entry.name}
            data-active={index === active ? '' : undefined}
            className={slots.dialItem()}
            // Out from the middle by its margin, which leaves its transform for its size.
            style={{ marginLeft: p.x, marginTop: p.y, transitionDelay: active === null ? `${index * 16}ms` : '0ms' }}
          >
            {withTone(entry, picker.tone)}
          </span>
        );
      })}
      <span aria-hidden="true" className={slots.dialMiddle()}>
        {active === null ? hint : entries[active]!.name}
      </span>
    </div>
  );
}
EmojiPickerDial.displayName = 'EmojiPicker.Dial';

export const EmojiPicker = Object.assign(EmojiPickerRoot, {
  Field: EmojiPickerField,
  Trigger: EmojiPickerTrigger,
  Content: EmojiPickerContent,
  Sphere: EmojiPickerSphere,
  Fan: EmojiPickerFan,
  Panel: EmojiPickerPanel,
  Reactions: EmojiPickerReactions,
  Dial: EmojiPickerDial,
});

export { EmojiPickerField, EmojiPickerTrigger, EmojiPickerContent, EmojiPickerSphere, EmojiPickerFan, EmojiPickerPanel, EmojiPickerReactions, EmojiPickerDial };

export default EmojiPicker
