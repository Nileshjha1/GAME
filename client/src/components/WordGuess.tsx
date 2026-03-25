'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '@/context/GameContext';
import { Home, RefreshCw, Trophy, Send, Search, Hash } from 'lucide-react';

const WORD_LIST = [
  'ABANDON', 'ABILITY', 'ABORTION', 'ABOUT', 'ABOVE', 'ABROAD', 'ABSENCE', 'ABSOLUTE', 'ABSORB', 'ABUSE',
  'ACADEMIC', 'ACCEPT', 'ACCESS', 'ACCIDENT', 'ACCOUNT', 'ACCURATE', 'ACCUSE', 'ACHIEVE', 'ACID', 'ACQUIRE',
  'ACROSS', 'ACTION', 'ACTIVE', 'ACTIVITY', 'ACTOR', 'ACTUAL', 'ADAPT', 'ADDITION', 'ADDRESS', 'ADEQUATE',
  'ADJUST', 'ADMIRAL', 'ADMISSION', 'ADMIT', 'ADOPT', 'ADULT', 'ADVANCE', 'ADVICE', 'ADVISE', 'ADVISOR',
  'AFFAIR', 'AFFECT', 'AFFORD', 'AFRAID', 'AFRICAN', 'AFTER', 'AGAIN', 'AGAINST', 'AGENCY', 'AGENDA',
  'AGENT', 'AGGRESSIVE', 'AGREE', 'AIRPLANE', 'AIRPORT', 'ALBUM', 'ALCOHOL', 'ALIVE', 'ALLIANCE', 'ALLOW',
  'ALMOST', 'ALONE', 'ALONG', 'ALREADY', 'ALTER', 'ALWAYS', 'AMAZING', 'AMERICAN', 'AMONG', 'AMOUNT',
  'ANALYST', 'ANALYZE', 'ANCIENT', 'ANGER', 'ANGLE', 'ANGRY', 'ANIMAL', 'ANNIVERSARY', 'ANNOUNCE', 'ANNUAL',
  'ANOTHER', 'ANSWER', 'ANXIETY', 'ANYBODY', 'ANYMORE', 'ANYONE', 'ANYTHING', 'ANYWAY', 'ANYWHERE', 'APART',
  'APPARENT', 'APPEAL', 'APPEAR', 'APPLE', 'APPOINT', 'APPROACH', 'APPROVE', 'ARABIC', 'ARCHITECT', 'ARGUE',
  'ARMED', 'AROUND', 'ARRANGE', 'ARRAY', 'ARRIVAL', 'ARRIVE', 'ARTICLE', 'ARTIST', 'ASIAN', 'ASIDE',
  'ASLEEP', 'ASPECT', 'ASSAULT', 'ASSERT', 'ASSESS', 'ASSIGN', 'ASSIST', 'ASSUME', 'ASSURE', 'ATHLETE',
  'ATMOSPHERE', 'ATTACH', 'ATTACK', 'ATTEMPT', 'ATTEND', 'ATTITUDE', 'ATTORNEY', 'ATTRACT', 'AUCTION', 'AUDIENCE',
  'AUTHOR', 'AVERAGE', 'AVOID', 'AWAIT', 'AWAKE', 'AWARD', 'AWARE', 'AWFUL', 'BACKWARD', 'BACTERIA',
  'BALANCE', 'BALLOON', 'BALLOT', 'BANANA', 'BARGAIN', 'BARRIER', 'BASEBALL', 'BASIC', 'BASKET', 'BATTERY',
  'BATTLE', 'BEACH', 'BECOME', 'BEFORE', 'BEGIN', 'BEHALF', 'BEHAVE', 'BEHIND', 'BELIEF', 'BELIEVE',
  'BELONG', 'BENEATH', 'BENEFIT', 'BESIDE', 'BETRAY', 'BETTER', 'BETWEEN', 'BEYOND', 'BILLION', 'BIOLOGY',
  'BIRTHDAY', 'BISHOP', 'BITTER', 'BLANKET', 'BLESS', 'BLOOD', 'BOARD', 'BOTTLE', 'BOTTOM', 'BOUNDARY',
  'BRANCH', 'BRAND', 'BRAVE', 'BREAD', 'BREAK', 'BREATH', 'BRIDGE', 'BRIGHT', 'BRING', 'BRITISH',
  'BROAD', 'BROKEN', 'BRONZE', 'BROTHER', 'BROWN', 'BRUSH', 'BUDGET', 'BUILD', 'BULLET', 'BURDEN',
  'BUREAU', 'BURIAL', 'BUSINESS', 'BUTTON', 'BUYER', 'CABINET', 'CAMERA', 'CAMPUS', 'CANCEL', 'CANCER',
  'CANDIDATE', 'CANVAS', 'CAPABLE', 'CAPACITY', 'CAPITAL', 'CAPTAIN', 'CAPTURE', 'CARBON', 'CAREER', 'CAREFUL',
  'CARRIER', 'CASTLE', 'CASUAL', 'CATALOG', 'CATCH', 'CATEGORY', 'CATTLE', 'CAUSE', 'CAUTION', 'CEILING',
  'CELEBRATE', 'CELLAR', 'CENTER', 'CENTRAL', 'CENTURY', 'CERTAIN', 'CHAIN', 'CHAIR', 'CHALLENGE', 'CHAMBER',
  'CHAMPION', 'CHANCE', 'CHANGE', 'CHANNEL', 'CHAPTER', 'CHARACTER', 'CHARGE', 'CHARITY', 'CHART', 'CHASE',
  'CHEAP', 'CHECK', 'CHEESE', 'CHEMICAL', 'CHERRY', 'CHEST', 'CHICKEN', 'CHIEF', 'CHILD', 'CHOICE',
  'CHOLESTEROL', 'CHOOSE', 'CHURCH', 'CIGARETTE', 'CIRCLE', 'CIRCUIT', 'CITIZEN', 'CITY', 'CIVIL', 'CLAIM',
  'CLASS', 'CLASSIC', 'CLEAN', 'CLEAR', 'CLERK', 'CLIENT', 'CLIMATE', 'CLIMB', 'CLINIC', 'CLOCK',
  'CLOSE', 'CLOTH', 'CLOUD', 'CLUSTER', 'COACH', 'COAST', 'COFFEE', 'COGNITIVE', 'COIN', 'COLD',
  'COLLAPSE', 'COLLECT', 'COLLEGE', 'COLONY', 'COLOR', 'COLUMN', 'COMBAT', 'COMBINE', 'COMEDY', 'COMFORT',
  'COMMAND', 'COMMENT', 'COMMERCE', 'COMMIT', 'COMMON', 'COMMUNITY', 'COMPANY', 'COMPARE', 'COMPETE', 'COMPLEX',
  'COMPUTER', 'CONCENTRATE', 'CONCEPT', 'CONCERN', 'CONCERT', 'CONCLUDE', 'CONCRETE', 'CONDITION', 'CONDUCT', 'CONFERENCE',
  'CONFESS', 'CONFIDENCE', 'CONFIRM', 'CONFLICT', 'CONFRONT', 'CONFUSE', 'CONGRESS', 'CONNECT', 'CONSCIOUS', 'CONSENT',
  'CONSERVE', 'CONSIDER', 'CONSIST', 'CONSTANT', 'CONSTITUTE', 'CONSUME', 'CONTACT', 'CONTAIN', 'CONTEMPORARY', 'CONTENT',
  'CONTEST', 'CONTEXT', 'CONTINUE', 'CONTRACT', 'CONTRARY', 'CONTRIBUTE', 'CONTROL', 'CONVERT', 'CONVINCE', 'COOKING',
  'COOPERATE', 'COPPER', 'CORNER', 'CORRECT', 'CORRIDOR', 'COSTUME', 'COTTON', 'COUNCIL', 'COUNSEL', 'COUNTER',
  'COUNTRY', 'COUNTY', 'COUPLE', 'COURAGE', 'COURSE', 'COUSIN', 'COVER', 'CRACK', 'CRAFT', 'CRASH',
  'CREATE', 'CREATURE', 'CREDIT', 'CRIME', 'CRISIS', 'CRITIC', 'CRITICAL', 'CROP', 'CROSS', 'CROWD',
  'CRUCIAL', 'CRUEL', 'CRUSH', 'CRYSTAL', 'CULTURAL', 'CULTURE', 'CUPBOARD', 'CURIOUS', 'CURRENT', 'CURTAIN',
  'CUSTOM', 'CUTTER', 'CYCLE', 'DAILY', 'DAIRY', 'DAMAGE', 'DANCE', 'DANGER', 'DARKNESS', 'DATABASE',
  'DAUGHTER', 'DEADLY', 'DEALER', 'DEBATE', 'DECADE', 'DECENT', 'DECIDE', 'DECISION', 'DECLARE', 'DECLINE',
  'DECORATE', 'DECREASE', 'DEDICATE', 'DEFEAT', 'DEFEND', 'DEFENSE', 'DEFICIT', 'DEFINE', 'DEFINITE', 'DEGREE',
  'DELAY', 'DELIVER', 'DEMAND', 'DEMOCRACY', 'DEMONSTRATE', 'DENIAL', 'DENSE', 'DEPART', 'DEPEND', 'DEPOSIT',
  'DEPRESS', 'DEPTH', 'DEPUTY', 'DERIVE', 'DESCRIBE', 'DESERT', 'DESERVE', 'DESIGN', 'DESIRE', 'DESKTOP',
  'DESPERATE', 'DESPITE', 'DESTROY', 'DETAIL', 'DETECT', 'DETERMINE', 'DEVELOP', 'DEVICE', 'DEVOTE', 'DIAGRAM',
  'DIALOGUE', 'DIAMOND', 'DIARY', 'DICTATE', 'DIFFER', 'DIGITAL', 'DIGNITY', 'DINNER', 'DIRECT', 'DIRTY',
  'DISASTER', 'DISCIPLE', 'DISCLOSE', 'DISCOUNT', 'DISCOVER', 'DISCUSS', 'DISEASE', 'DISMISS', 'DISPLAY', 'DISPUTE',
  'DISTANCE', 'DISTINCT', 'DISTORT', 'DISTRICT', 'DIVIDE', 'DIVINE', 'DIVORCE', 'DOCTOR', 'DOCUMENT', 'DOMAIN',
  'DOMESTIC', 'DOMINATE', 'DONATE', 'DOUBLE', 'DOUBT', 'DOZEN', 'DRAFT', 'DRAGON', 'DRAMA', 'DREAM',
  'DRESS', 'DRIFT', 'DRINK', 'DRIVE', 'DRIVER', 'DROWN', 'DRUNK', 'DURING', 'DYNAMIC', 'EAGER',
  'EAGLE', 'EARLY', 'EARTH', 'EASILY', 'EASTERN', 'ECOLOGY', 'ECONOMIC', 'ECONOMY', 'EDITOR', 'EDUCATION',
  'EFFECT', 'EFFORT', 'EIGHT', 'EITHER', 'ELASTIC', 'ELBOW', 'ELDER', 'ELECT', 'ELECTRIC', 'ELEGANT',
  'ELEMENT', 'ELEPHANT', 'ELEVATE', 'ELEVEN', 'ELIMINATE', 'ELITE', 'ELSEWHERE', 'EMAIL', 'EMBARK', 'EMBRACE',
  'EMERGE', 'EMISSION', 'EMOTION', 'EMPHASIS', 'EMPIRE', 'EMPLOY', 'EMPTY', 'ENABLE', 'ENACT', 'ENCLOSE',
  'ENCOUNTER', 'ENCOURAGE', 'ENDURE', 'ENERGY', 'ENFORCE', 'ENGAGE', 'ENGINE', 'ENGLISH', 'ENHANCE', 'ENJOY',
  'ENLARGE', 'ENOUGH', 'ENROLL', 'ENSURE', 'ENTER', 'ENTIRE', 'ENTITY', 'ENTRANCE', 'ENTRY', 'ENVELOPE',
  'ENVIRONMENT', 'EPISODE', 'EQUAL', 'EQUATION', 'EQUIP', 'EQUITY', 'ERROR', 'ESCAPE', 'ESCORT', 'ESSAY',
  'ESSENCE', 'ESTABLISH', 'ESTATE', 'ESTIMATE', 'ETHICAL', 'ETHNIC', 'EUROPEAN', 'EVALUATE', 'EVENING', 'EVENT',
  'EVERY', 'EVIDENCE', 'EVOLUTION', 'EXACT', 'EXAMINE', 'EXAMPLE', 'EXCEED', 'EXCEPT', 'EXCESS', 'EXCHANGE',
  'EXCITE', 'EXCLUDE', 'EXCUSE', 'EXECUTE', 'EXERCISE', 'EXHAUST', 'EXHIBIT', 'EXIST', 'EXIT', 'EXPAND',
  'EXPECT', 'EXPENSE', 'EXPERT', 'EXPLAIN', 'EXPLODE', 'EXPLORE', 'EXPORT', 'EXPOSE', 'EXPRESS', 'EXTEND',
  'EXTENT', 'EXTRACT', 'EXTRAORDINARY', 'EXTREME', 'FABRIC', 'FACIAL', 'FACILITY', 'FACTOR', 'FACTORY', 'FACULTY',
  'FAILURE', 'FAIRLY', 'FAITH', 'FALSE', 'FAMILY', 'FAMOUS', 'FANTASY', 'FARMER', 'FASHION', 'FASTEN',
  'FATAL', 'FATHER', 'FATIGUE', 'FAUCET', 'FAULT', 'FAVOR', 'FAVORITE', 'FEARFUL', 'FEATURE', 'FEDERAL',
  'FELLOW', 'FEMALE', 'FENCE', 'FERTILIZER', 'FESTIVAL', 'FETCH', 'FEVER', 'FICTION', 'FIELD', 'FIERCE',
  'FIFTEEN', 'FIFTY', 'FIGHT', 'FIGURE', 'FILTER', 'FINAL', 'FINANCE', 'FINDING', 'FINGER', 'FINISH',
  'FIREPLACE', 'FIRMWARE', 'FIRST', 'FISCAL', 'FISHING', 'FITNESS', 'FIXED', 'FLAME', 'FLASH', 'FLAVOR',
  'FLEET', 'FLESH', 'FLIGHT', 'FLOAT', 'FLOOD', 'FLOOR', 'FLOWER', 'FLUID', 'FLYER', 'FOCUS',
  'FOLLOW', 'FONDNESS', 'FOOTBALL', 'FORBID', 'FORCE', 'FORECAST', 'FOREIGN', 'FOREST', 'FOREVER', 'FORGET',
  'FORGIVE', 'FORMAL', 'FORMAT', 'FORMER', 'FORMULA', 'FORTUNE', 'FORWARD', 'FOSSIL', 'FOSTER', 'FOUNDATION',
  'FOURTEEN', 'FOURTH', 'FRACTION', 'FRAGILE', 'FRAME', 'FREEDOM', 'FREEZE', 'FREQUENT', 'FRESH', 'FRIEND',
  'FRIGHT', 'FRONT', 'FROZEN', 'FRUIT', 'FUEL', 'FULFILL', 'FUNCTION', 'FUNDAMENTAL', 'FUNERAL', 'FUNNY',
  'FURNITURE', 'FUTURE', 'GALAXY', 'GALLERY', 'GAMBLE', 'GARDEN', 'GARLIC', 'GATHER', 'GENDER', 'GENERAL',
  'GENERATE', 'GENERIC', 'GENEROUS', 'GENETIC', 'GENIUS', 'GENTLE', 'GENUINE', 'GEOGRAPHY', 'GERMAN', 'GESTURE',
  'GHOST', 'GIANT', 'GIFTED', 'GLANCE', 'GLASS', 'GLOBAL', 'GLORY', 'GLOVE', 'GOLF', 'GORGEOUS',
  'GOVERN', 'GRACE', 'GRADE', 'GRADUATE', 'GRAIN', 'GRAND', 'GRANT', 'GRAPHIC', 'GRASS', 'GRATEFUL',
  'GRAVE', 'GRAVITY', 'GREAT', 'GREEK', 'GREEN', 'GREET', 'GRIEF', 'GROCERY', 'GROUND', 'GROUP',
  'GROWTH', 'GUARD', 'GUESS', 'GUEST', 'GUIDE', 'GUILTY', 'GUITAR', 'HABIT', 'HALFWAY', 'HAMMER',
  'HANDLE', 'HANDSOME', 'HAPPEN', 'HAPPY', 'HARBOR', 'HARDLY', 'HARVEST', 'HASTE', 'HATRED', 'HAZARD',
  'HEALTH', 'HEARING', 'HEART', 'HEAVEN', 'HEAVY', 'HEIGHT', 'HELICOPTER', 'HELPFUL', 'HERITAGE', 'HEROIC',
  'HIDDEN', 'HIERARCHY', 'HIGHWAY', 'HILARIOUS', 'HISTORY', 'HOCKEY', 'HOLLOW', 'HOLIDAY', 'HONEST', 'HONOR',
  'HORIZON', 'HORROR', 'HOSPITAL', 'HOSTILE', 'HOTEL', 'HOUSEHOLD', 'HOWEVER', 'HUMAN', 'HUMBLE', 'HUMOR',
  'HUNGRY', 'HUNTER', 'HURRY', 'HYBRID', 'HYDROGEN', 'HYPOTHESIS', 'ICEBERG', 'IDEAL', 'IDENTIFY', 'IDENTITY',
  'IGNORE', 'ILLNESS', 'ILLUSION', 'IMAGE', 'IMAGINE', 'IMMEDIATE', 'IMMENSE', 'IMMIGRATE', 'IMPACT', 'IMPLEMENT',
  'IMPLY', 'IMPORT', 'IMPOSE', 'IMPOSSIBLE', 'IMPRESS', 'IMPROVE', 'IMPULSE', 'INCIDENT', 'INCLUDE', 'INCOME',
  'INCREASE', 'INDEED', 'INDEX', 'INDIAN', 'INDICATE', 'INDOOR', 'INDUSTRY', 'INFANT', 'INFECT', 'INFLATION',
  'INFLUENCE', 'INFORM', 'INITIAL', 'INJECT', 'INJURY', 'INLAND', 'INNER', 'INNOCENT', 'INNOVATE', 'INPUT',
  'INQUIRY', 'INSIDE', 'INSIGHT', 'INSIST', 'INSPECT', 'INSPIRE', 'INSTALL', 'INSTANCE', 'INSTANT', 'INSTEAD',
  'INSTITUTE', 'INSTRUCT', 'INSULT', 'INSURANCE', 'INTAKE', 'INTEGRAL', 'INTELLECT', 'INTEND', 'INTENSE', 'INTENT',
  'INTERACT', 'INTEREST', 'INTERIOR', 'INTERNAL', 'INTERNATIONAL', 'INTERNET', 'INTERPRET', 'INTERRUPT', 'INTERVAL', 'INTERVIEW',
  'INTIMATE', 'INTO', 'INTRINSIC', 'INTRODUCE', 'INVADE', 'INVENT', 'INVEST', 'INVITE', 'INVOLVE', 'IRONIC',
  'ISLAND', 'ISOLATE', 'ISRAELI', 'ISSUE', 'ITALIAN', 'ITEM', 'JACKET', 'JAPANESE', 'JEWELRY', 'JOURNAL',
  'JOURNEY', 'JOYFUL', 'JUDGE', 'JUDICIAL', 'JUICE', 'JUNIOR', 'JUSTICE', 'JUSTIFY', 'KITCHEN', 'KNIFE',
  'KNIGHT', 'KNOWLEDGE', 'LABEL', 'LABOR', 'LADDER', 'LADY', 'LANDSCAPE', 'LANGUAGE', 'LAPTOP', 'LARGE',
  'LASER', 'LASTLY', 'LATELY', 'LATEST', 'LATIN', 'LATTER', 'LAUGH', 'LAUNCH', 'LAUNDRY', 'LAYER',
  'LEADER', 'LEAGUE', 'LEARN', 'LEASE', 'LEATHER', 'LEAVE', 'LEGACY', 'LEGAL', 'LEGEND', 'LEISURE',
  'LEMON', 'LENGTH', 'LESSON', 'LETTER', 'LEVEL', 'LIABILITY', 'LIBERAL', 'LIBRARY', 'LICENSE', 'LIGHT',
  'LIKELY', 'LIMIT', 'LINEAR', 'LINEN', 'LINKAGE', 'LIQUID', 'LISTEN', 'LITERARY', 'LITTLE', 'LIVING',
  'LOCAL', 'LOCATE', 'LOCKER', 'LOGIC', 'LONELY', 'LOOK', 'LOOSE', 'LORRY', 'LOSER', 'LOUDER',
  'LOVELY', 'LOVER', 'LOWER', 'LOYALTY', 'LUCKY', 'LUGGAGE', 'LUMBER', 'LUNAR', 'LUNCH', 'LUXURY',
  'MACHINE', 'MADNESS', 'MAGAZINE', 'MAGIC', 'MAGNET', 'MAGNIFY', 'MAIDEN', 'MAINFRAME', 'MAINTAIN', 'MAJOR',
  'MAKER', 'MALICE', 'MAMMAL', 'MANAGE', 'MANDATE', 'MANNER', 'MANUAL', 'MANUFACTURE', 'MAPLE', 'MARGIN',
  'MARINE', 'MARKET', 'MARRIAGE', 'MARTIAL', 'MARVEL', 'MASK', 'MASSIVE', 'MASTER', 'MATCH', 'MATERIAL',
  'MATHEMATIC', 'MATRIX', 'MATTER', 'MAXIMUM', 'MAYOR', 'MEANING', 'MEASURE', 'MECHANIC', 'MEDAL', 'MEDIA',
  'MEDICAL', 'MEDICINE', 'MEDIUM', 'MEMBER', 'MEMORY', 'MENTAL', 'MENTOR', 'MERCHANT', 'MERCY', 'MERELY',
  'MERIT', 'MESSAGE', 'METAL', 'METHOD', 'METRIC', 'MEXICAN', 'MIDDLE', 'MIGHTY', 'MILITARY', 'MILLION',
  'MINERAL', 'MINIMUM', 'MINISTER', 'MINORITY', 'MINUTE', 'MIRROR', 'MISERY', 'MISSILE', 'MISSION', 'MISTAKE',
  'MIXED', 'MIXTURE', 'MOBILE', 'MODERN', 'MODEST', 'MODIFY', 'MODULE', 'MOMENT', 'MONARCH', 'MONEY',
  'MONITOR', 'MONKEY', 'MONTH', 'MORAL', 'MORNING', 'MORTAL', 'MOTHER', 'MOTION', 'MOTIVE', 'MOUNTAIN',
  'MOUSE', 'MOUTH', 'MOVEMENT', 'MOVIE', 'MULTIPLE', 'MUMMY', 'MURDER', 'MUSCLE', 'MUSEUM', 'MUSIC',
  'MUTUAL', 'MYSTERY', 'MYTH', 'NAKED', 'NAMELY', 'NARROW', 'NATION', 'NATIVE', 'NATURAL', 'NATURE',
  'NEARBY', 'NEARLY', 'NEATLY', 'NEBULA', 'NECESSARY', 'NECK', 'NEEDLE', 'NEGLECT', 'NEIGHBOR', 'NEITHER',
  'NERVE', 'NEST', 'NETWORK', 'NEUTRAL', 'NEVER', 'NEWLY', 'NICKEL', 'NIECE', 'NIGHT', 'NINE',
  'NOBLE', 'NOBODY', 'NOISE', 'NOMINAL', 'NORMAL', 'NORTHERN', 'NOSTRIL', 'NOTABLE', 'NOTARY', 'NOTICE',
  'NOTION', 'NOVEL', 'NOWHERE', 'NUCLEAR', 'NUMBER', 'NUMEROUS', 'NURSE', 'NURTURE', 'OBJECT', 'OBLIGE',
  'OBSERVE', 'OBTAIN', 'OBVIOUS', 'OCCASION', 'OCCUPY', 'OCCUR', 'OCEAN', 'OFFER', 'OFFICE', 'OFFICER',
  'OFFICIAL', 'OFTEN', 'ONLINE', 'ONLY', 'OPENING', 'OPERATE', 'OPINION', 'OPPONENT', 'OPPORTUNITY', 'OPPOSE',
  'OPTION', 'ORANGE', 'ORBIT', 'ORCHARD', 'ORDER', 'ORDINARY', 'ORGAN', 'ORIGIN', 'OTHER', 'OUGHT',
  'OUTCOME', 'OUTDOOR', 'OUTER', 'OUTPUT', 'OUTSIDE', 'OVAL', 'OVER', 'OVERCOME', 'OVERLOOK', 'OWNER',
  'OXYGEN', 'OYSTER', 'PACIFIC', 'PACKAGE', 'PACKET', 'PADDLE', 'PAGE', 'PAINFUL', 'PAINT', 'PALACE',
  'PALETTE', 'PANEL', 'PANIC', 'PAPER', 'PARADE', 'PARCEL', 'PARDON', 'PARENT', 'PARISH', 'PARK',
  'PARLIAMENT', 'PARROT', 'PARTIAL', 'PARTICLE', 'PARTNER', 'PARTY', 'PASSAGE', 'PASSENGER', 'PASSION', 'PASSIVE',
  'PASSPORT', 'PASTURE', 'PATCH', 'PATENT', 'PATHWAY', 'PATIENT', 'PATROL', 'PATTERN', 'PAUSE', 'PAYMENT',
  'PEACEFUL', 'PEARL', 'PEASANT', 'PELICAN', 'PENALTY', 'PENCIL', 'PENDANT', 'PEOPLE', 'PEPPER', 'PERCEIVE',
  'PERCENT', 'PERFECT', 'PERFORM', 'PERIOD', 'PERMIT', 'PERSON', 'PERSPECTIVE', 'PETITION', 'PHANTOM', 'PHASE',
  'PHENOMENON', 'PHILOSOPHY', 'PHONE', 'PHOTO', 'PHRASE', 'PHYSICAL', 'PHYSICS', 'PIANO', 'PICKET', 'PICNIC',
  'PICTURE', 'PIECE', 'PIERCING', 'PIGEON', 'PILGRIM', 'PILLAR', 'PILLOW', 'PILOT', 'PIONEER', 'PIPELINE',
  'PIRATE', 'PISTOL', 'PITCHER', 'PLACE', 'PLACID', 'PLAGUE', 'PLANET', 'PLASTIC', 'PLATE', 'PLATFORM',
  'PLAYER', 'PLEASE', 'PLEASURE', 'PLEDGE', 'PLENTY', 'PLIGHT', 'PLUMBER', 'PLUNGE', 'POCKET', 'POEM',
  'POETRY', 'POINT', 'POISON', 'POLICE', 'POLICY', 'POLISH', 'POLITE', 'POLITICAL', 'POLLUTE', 'POLO',
  'PONDER', 'POORLY', 'POPULAR', 'PORTABLE', 'PORTER', 'PORTION', 'PORTRAIT', 'POSITION', 'POSITIVE', 'POSSESS',
  'POSSIBLE', 'POSTAGE', 'POSTURE', 'POTATO', 'POTENCY', 'POTENTIAL', 'POULTRY', 'POVERTY', 'POWDER', 'POWERFUL',
  'PRACTICAL', 'PRACTICE', 'PRAISE', 'PRAYER', 'PREACH', 'PRECIOUS', 'PRECISE', 'PREDICT', 'PREFER', 'PREFIX',
  'PREGNANT', 'PREMIER', 'PREPARE', 'PRESENCE', 'PRESENT', 'PRESERVE', 'PRESIDENT', 'PRESSURE', 'PRESUME', 'PRETEND',
  'PRETTY', 'PREVENT', 'PREVIEW', 'PREVIOUS', 'PRICE', 'PRICK', 'PRIDE', 'PRIEST', 'PRIMARY', 'PRIME',
  'PRIMITIVE', 'PRINCE', 'PRINCESS', 'PRINCIPLE', 'PRINT', 'PRIORITY', 'PRISON', 'PRIVATE', 'PRIVILEGE', 'PRIZE',
  'PROBABLE', 'PROBLEM', 'PROCEDURE', 'PROCESS', 'PRODUCE', 'PRODUCT', 'PROFESS', 'PROFILE', 'PROFIT', 'PROGRAM',
  'PROGRESS', 'PROJECT', 'PROMISE', 'PROMOTE', 'PROMPT', 'PRONOUN', 'PROOF', 'PROPER', 'PROPERTY', 'PROPHET',
  'PROPOSE', 'PROSPECT', 'PROTECT', 'PROTEIN', 'PROTEST', 'PROTOCOL', 'PROUD', 'PROVE', 'PROVIDE', 'PROVINCE',
  'PROVOKE', 'PROXY', 'PRUDENT', 'PSALM', 'PSYCHOLOGY', 'PUBLIC', 'PUBLISH', 'PUDDING', 'PULSE', 'PUMP',
  'PUNCH', 'PUNISH', 'PUPIL', 'PUPPET', 'PURCHASE', 'PURELY', 'PURGE', 'PURITY', 'PURPLE', 'PURPOSE',
  'PURSUIT', 'PUZZLE', 'PYRAMID', 'QUALIFY', 'QUALITY', 'QUARREL', 'QUARTER', 'QUEEN', 'QUERY', 'QUEST',
  'QUESTION', 'QUICKLY', 'QUIET', 'QUILT', 'QUITE', 'QUIVER', 'QUOTA', 'QUOTE', 'RABBIT', 'RACIAL',
  'RADAR', 'RADIANT', 'RADICAL', 'RADIO', 'RADIUS', 'RAFT', 'RAILWAY', 'RAINBOW', 'RAISE', 'RALLY',
  'RANDOM', 'RANGE', 'RAPID', 'RARELY', 'RATHER', 'RATING', 'RATIO', 'RATTLE', 'REACTOR', 'READER',
  'READILY', 'READY', 'REALITY', 'REALIZE', 'REALLY', 'REASON', 'REBEL', 'RECALL', 'RECEIVE', 'RECENT',
  'RECIPE', 'RECKON', 'RECOGNIZE', 'RECOMMEND', 'RECORD', 'RECOVER', 'RECRUIT', 'RECYCLE', 'REDUCE', 'REFER',
  'REFINED', 'REFLECT', 'REFORM', 'REFUGE', 'REFUND', 'REFUSE', 'REGARD', 'REGIME', 'REGION', 'REGISTER',
  'REGRET', 'REGULAR', 'REJECT', 'RELATE', 'RELAX', 'RELEASE', 'RELEVANT', 'RELIEF', 'RELIGION', 'REMAIN',
  'REMARK', 'REMEDY', 'REMEMBER', 'REMIND', 'REMOTE', 'REMOVE', 'RENDER', 'RENEW', 'REPAIR', 'REPEAT',
  'REPLACE', 'REPLY', 'REPORT', 'REPRESENT', 'REPUBLIC', 'REPUTE', 'REQUEST', 'REQUIRE', 'RESCUE', 'RESEARCH',
  'RESERVE', 'RESIDE', 'RESIGN', 'RESIST', 'RESORT', 'RESOURCE', 'RESPECT', 'RESPOND', 'RESPONSE', 'RESTORE',
  'RESTRICT', 'RESULT', 'RESUME', 'RETAIL', 'RETAIN', 'RETIRE', 'RETURN', 'REVEAL', 'REVENGE', 'REVENUE',
  'REVERSE', 'REVIEW', 'REVISE', 'REVIVE', 'REWARD', 'RHYTHM', 'RIBBON', 'RICHLY', 'RIDDLE', 'RIDER',
  'RIGHT', 'RIGID', 'RING', 'RISE', 'RITUAL', 'RIVAL', 'RIVER', 'ROBOT', 'ROCKET', 'RODEO',
  'ROLLER', 'ROMAN', 'ROMANCE', 'ROOF', 'ROOM', 'ROOT', 'ROPE', 'ROSE', 'ROUGH', 'ROUND',
  'ROUTE', 'ROUTINE', 'ROYAL', 'RUBBER', 'RUBY', 'RUGGED', 'RUIN', 'RULER', 'RUMOR', 'RUNNER',
  'RURAL', 'RUSSIAN', 'RUSTY', 'SACRED', 'SADDLE', 'SAFELY', 'SAFETY', 'SAILOR', 'SALARY', 'SALMON',
  'SAMPLE', 'SANDAL', 'SANDWICH', 'SATIRE', 'SATISFY', 'SAUCE', 'SAVAGE', 'SAVING', 'SCALAR', 'SCALE',
  'SCARCE', 'SCARE', 'SCENE', 'SCENT', 'SCHEDULE', 'SCHEME', 'SCHOOL', 'SCIENCE', 'SCIENTIST', 'SCORE',
  'SCORN', 'SCOUT', 'SCRAPE', 'SCRATCH', 'SCREAM', 'SCREEN', 'SCRIPT', 'SCROLL', 'SCULPT', 'SEARCH',
  'SEASON', 'SECOND', 'SECRET', 'SECTION', 'SECTOR', 'SECURE', 'SEDIMENT', 'SELECT', 'SELLER', 'SEMESTER',
  'SENATE', 'SENDER', 'SENIOR', 'SENSE', 'SENSOR', 'SENTENCE', 'SEPARATE', 'SEQUENCE', 'SERENE', 'SERIAL',
  'SERIES', 'SERIOUS', 'SERVANT', 'SERVER', 'SERVICE', 'SESSION', 'SETTLE', 'SEVEN', 'SEVERAL', 'SEVERE',
  'SHADOW', 'SHAKE', 'SHALL', 'SHALLOW', 'SHAME', 'SHAPE', 'SHARE', 'SHARP', 'SHEET', 'SHELF',
  'SHELL', 'SHELTER', 'SHIELD', 'SHIFT', 'SHINE', 'SHIP', 'SHIRT', 'SHIVER', 'SHOCK', 'SHOOT',
  'SHOP', 'SHORE', 'SHORT', 'SHOULDER', 'SHOUT', 'SHOVEL', 'SHOWER', 'SHRINK', 'SHUTTER', 'SIGNAL',
  'SIGNATURE', 'SILENCE', 'SILENT', 'SILVER', 'SIMILAR', 'SIMPLE', 'SIMULATE', 'SINCERE', 'SINGLE', 'SINK',
  'SISTER', 'SITE', 'SIXTY', 'SIZE', 'SKETCH', 'SKILL', 'SKIRT', 'SKULL', 'SLEEP', 'SLICE',
  'SLIDE', 'SLIGHT', 'SLOGAN', 'SLOPE', 'SLOWLY', 'SMALL', 'SMART', 'SMELL', 'SMILE', 'SMOKE',
  'SMOOTH', 'SNAKE', 'SOAP', 'SOCCER', 'SOCIAL', 'SOCIETY', 'SOCKET', 'SODIUM', 'SOFTLY', 'SOLAR',
  'SOLDER', 'SOLDIER', 'SOLELY', 'SOLID', 'SOLO', 'SOLUTION', 'SOLVE', 'SOMEBODY', 'SOMEONE', 'SOMETHING',
  'SOMETIME', 'SOMEWHAT', 'SOMEWHERE', 'SONG', 'SOON', 'SORRY', 'SOUND', 'SOURCE', 'SOUTHERN', 'SOVIET',
  'SPACE', 'SPANISH', 'SPARE', 'SPARK', 'SPEAK', 'SPECIAL', 'SPECIES', 'SPECIFY', 'SPECTACLE', 'SPEECH',
  'SPEED', 'SPELL', 'SPEND', 'SPHERE', 'SPICE', 'SPIDER', 'SPIKE', 'SPIN', 'SPIRIT', 'SPLASH',
  'SPLIT', 'SPOIL', 'SPOKEN', 'SPONSOR', 'SPOON', 'SPORT', 'SPOT', 'SPREAD', 'SPRING', 'SQUARE',
  'STABLE', 'STACK', 'STADIUM', 'STAFF', 'STAGE', 'STAIN', 'STAIR', 'STAKE', 'STALL', 'STAMP',
  'STAND', 'STANDARD', 'STAR', 'START', 'STATE', 'STATIC', 'STATION', 'STATUE', 'STATUS', 'STAY',
  'STEADY', 'STEAM', 'STEEL', 'STEEP', 'STEER', 'STEM', 'STEP', 'STICK', 'STIFF', 'STILL',
  'STING', 'STIR', 'STOCK', 'STOMACH', 'STONE', 'STOP', 'STORAGE', 'STORE', 'STORM', 'STORY',
  'STRAIGHT', 'STRANGE', 'STRATEGY', 'STREAM', 'STREET', 'STRENGTH', 'STRETCH', 'STRICT', 'STRIKE', 'STRING',
  'STRIP', 'STROKE', 'STRONG', 'STRUCT', 'STRUGGLE', 'STUDENT', 'STUDIO', 'STUDY', 'STUFF', 'STUPID',
  'STYLE', 'SUBJECT', 'SUBMIT', 'SUBSTANCE', 'SUBTLE', 'SUBURB', 'SUBWAY', 'SUCCESS', 'SUCKER', 'SUDDEN',
  'SUFFER', 'SUGAR', 'SUGGEST', 'SUICIDE', 'SUITE', 'SULPHUR', 'SUMMARY', 'SUMMER', 'SUMMIT', 'SUNDAY',
  'SUNNY', 'SUNRISE', 'SUNSET', 'SUPER', 'SUPERB', 'SUPERIOR', 'SUPPER', 'SUPPLY', 'SUPPORT', 'SUPPOSE',
  'SUPREME', 'SURELY', 'SURFACE', 'SURGE', 'SURGERY', 'SURPLUS', 'SURPRISE', 'SURROUND', 'SURVEY', 'SURVIVE',
  'SUSPECT', 'SUSPEND', 'SUSTAIN', 'SWALLOW', 'SWAMP', 'SWAN', 'SWEAR', 'SWEAT', 'SWEEP', 'SWEET',
  'SWELL', 'SWIFT', 'SWIM', 'SWING', 'SWITCH', 'SWORD', 'SYMBOL', 'SYMPTOM', 'SYNTAX', 'SYSTEM',
  'TABLE', 'TABLET', 'TACTIC', 'TAILOR', 'TALENT', 'TALK', 'TANK', 'TAPE', 'TARGET', 'TARIFF',
  'TASK', 'TASTE', 'TATTOO', 'TAUGHT', 'TEACH', 'TEAM', 'TEAR', 'TECHNICAL', 'TECHNIQUE', 'TECHNOLOGY',
  'TEETH', 'TELL', 'TEMPER', 'TEMPLE', 'TEMPO', 'TENDER', 'TENNIS', 'TENSION', 'TENT', 'TERM',
  'TERRAIN', 'TERRIBLE', 'TERROR', 'TEST', 'TEXT', 'THANK', 'THEATER', 'THEORY', 'THERAPY', 'THERE',
  'THESE', 'THICK', 'THIEF', 'THIGH', 'THING', 'THINK', 'THIRD', 'THIRSTY', 'THIRTEEN', 'THIRTY',
  'THOUGH', 'THOUGHT', 'THOUSAND', 'THREAD', 'THREAT', 'THREE', 'THRILL', 'THROAT', 'THROUGH', 'THROW',
  'THUMB', 'THUNDER', 'TICKET', 'TIGER', 'TIGHT', 'TIMBER', 'TIME', 'TIMING', 'TINY', 'TISSUE',
  'TITLE', 'TOAST', 'TODAY', 'TOKEN', 'TOILET', 'TOLERATE', 'TOMATO', 'TONGUE', 'TONIGHT', 'TOOL',
  'TOOTH', 'TOPIC', 'TORCH', 'TOTAL', 'TOUCH', 'TOUGH', 'TOWARD', 'TOWER', 'TOWN', 'TOXIC',
  'TRACE', 'TRACK', 'TRACTOR', 'TRADE', 'TRADITION', 'TRAFFIC', 'TRAGEDY', 'TRAIL', 'TRAIN', 'TRAIT',
  'TRANSACTION', 'TRANSFER', 'TRANSFORM', 'TRANSIT', 'TRANSLATE', 'TRANSMIT', 'TRANSPORT', 'TRAP', 'TRAVEL', 'TREASURE',
  'TREAT', 'TREE', 'TREND', 'TRIAL', 'TRIANGLE', 'TRIBAL', 'TRICK', 'TRIGGER', 'TRIP', 'TRIPLE',
  'TRIUMPH', 'TROOP', 'TROPHY', 'TROPIC', 'TROUBLE', 'TRUCK', 'TRUMPET', 'TRUNK', 'TRUST', 'TRUTH',
  'TRYING', 'TUBE', 'TUMOR', 'TUNNEL', 'TURKEY', 'TURN', 'TURTLE', 'TWELVE', 'TWENTY', 'TWICE',
  'TWIN', 'TWIST', 'TYPE', 'TYPICAL', 'UGLY', 'ULTIMATE', 'UMBRELLA', 'UNABLE', 'UNCERTAIN', 'UNCLE',
  'UNDER', 'UNDERSTAND', 'UNIFORM', 'UNION', 'UNIQUE', 'UNIT', 'UNITED', 'UNIVERSE', 'UNIVERSITY', 'UNKNOWN',
  'UNLESS', 'UNLIKE', 'UNTIL', 'UPDATE', 'UPON', 'UPPER', 'UPWARD', 'URBAN', 'URGENT', 'USAGE',
  'USEFUL', 'USER', 'USUAL', 'UTILITY', 'UTMOST', 'VACANCY', 'VACATION', 'VACUUM', 'VAGUE', 'VALID',
  'VALLEY', 'VALUE', 'VALVE', 'VANISH', 'VAPOR', 'VARIABLE', 'VARIETY', 'VARIOUS', 'VARY', 'VAST',
  'VEGETABLE', 'VEHICLE', 'VELOCITY', 'VENDOR', 'VENTURE', 'VERB', 'VERDICT', 'VERIFY', 'VERSION', 'VESSEL',
  'VETERAN', 'VICTIM', 'VICTORY', 'VIDEO', 'VIEWER', 'VILLAGE', 'VIOLATE', 'VIOLENCE', 'VIRTUAL', 'VIRTUE',
  'VIRUS', 'VISIBLE', 'VISION', 'VISIT', 'VISUAL', 'VITAL', 'VOICE', 'VOLUME', 'VOLUNTARY', 'VOTE',
  'VOTER', 'VOYAGE', 'WAGES', 'WAGON', 'WAIST', 'WAIT', 'WAIVER', 'WAKE', 'WALK', 'WALLET',
  'WALNUT', 'WANDER', 'WANT', 'WARMTH', 'WARN', 'WARRANT', 'WARRIOR', 'WASTE', 'WATCH', 'WATER',
  'WAVE', 'WEAK', 'WEALTH', 'WEAPON', 'WEAR', 'WEATHER', 'WEAVE', 'WEDDING', 'WEEKLY', 'WEIGHT',
  'WEIRD', 'WELCOME', 'WELFARE', 'WELL', 'WESTERN', 'WHALE', 'WHAT', 'WHEAT', 'WHEEL', 'WHERE',
  'WHETHER', 'WHICH', 'WHILE', 'WHISPER', 'WHITE', 'WHOLE', 'WHOLLY', 'WHOSE', 'WICKED', 'WIDELY',
  'WIDOW', 'WIDTH', 'WIFE', 'WILD', 'WILDERNESS', 'WILLING', 'WINDOW', 'WINDY', 'WINE', 'WING',
  'WINNER', 'WINTER', 'WIPE', 'WIRE', 'WISDOM', 'WISE', 'WISH', 'WITH', 'WITHIN', 'WITHOUT',
  'WITNESS', 'WIZARD', 'WOLF', 'WOMAN', 'WONDER', 'WOOD', 'WOOL', 'WORD', 'WORK', 'WORKER',
  'WORLD', 'WORRY', 'WORSE', 'WORTH', 'WOULD', 'WOUND', 'WRAP', 'WRATH', 'WRECK', 'WRESTLE',
  'WRIST', 'WRITE', 'WRITER', 'WRONG', 'YACHT', 'YARD', 'YEARLY', 'YELLOW', 'YIELD', 'YOUNG',
  'YOUTH', 'ZEBRA', 'ZERO', 'ZONE'
];

const WordGuess = () => {
  const { setCurrentGame } = useGame();
  const [targetWord, setTargetWord] = useState('');
  const [scrambledWord, setScrambledWord] = useState('');
  const [guess, setGuess] = useState('');
  const [gameOver, setGameOver] = useState(false);
  const [win, setWin] = useState(false);
  const [score, setScore] = useState(0);

  const resetGame = () => {
    const word = WORD_LIST[Math.floor(Math.random() * WORD_LIST.length)];
    setTargetWord(word);
    
    // Scramble the word
    const scrambled = word.split('').sort(() => Math.random() - 0.5).join('');
    setScrambledWord(scrambled);
    setGuess('');
    setGameOver(false);
    setWin(false);
  };

  useEffect(() => {
    resetGame();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (guess.toUpperCase() === targetWord) {
      setWin(true);
      setGameOver(true);
      setScore(s => s + 50);
    } else {
      setGameOver(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] p-4 md:p-8 lg:p-12 flex flex-col items-center justify-center overflow-x-hidden">
      <div className="max-w-7xl w-full flex flex-col lg:flex-row gap-8 items-start justify-center">
        
        {/* Stats Panel - Top on Mobile, Left on Desktop */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-full lg:w-72 space-y-6"
        >
          <div className="bg-[#1e293b] p-6 md:p-8 rounded-[2.5rem] border border-white/5 shadow-2xl text-center space-y-4">
            <div className="w-16 h-16 bg-rose-600 rounded-2xl flex items-center justify-center mx-auto shadow-xl shadow-rose-600/20">
              <Search className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white tracking-tighter">Word Guess</h1>
              <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mt-1">1000+ Word Vault</p>
            </div>
            <div className="pt-4">
               <div className="bg-[#0f172a] p-4 rounded-2xl border border-white/5 flex items-center justify-between">
                  <span className="text-slate-500 font-black uppercase tracking-widest text-[10px]">Session Score</span>
                  <span className="text-rose-500 text-2xl font-black">{score}</span>
               </div>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-1 gap-3">
             <button onClick={() => setCurrentGame('hub')} className="w-full py-4 bg-white/5 hover:bg-white/10 text-white font-black rounded-2xl transition-all border border-white/5 flex items-center justify-center gap-2 text-xs uppercase tracking-widest">
                <Home className="w-4 h-4 text-slate-400" /> Hub
             </button>
             <button onClick={resetGame} className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-2xl transition-all shadow-xl shadow-blue-600/20 flex items-center justify-center gap-2 text-xs uppercase tracking-widest">
                <RefreshCw className="w-4 h-4" /> Scramble
             </button>
          </div>
        </motion.div>

        {/* Game Area */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#1e293b] p-6 md:p-12 rounded-[2.5rem] md:rounded-[3rem] border border-white/10 shadow-2xl space-y-10 md:space-y-12 flex-1 w-full max-w-2xl overflow-hidden"
        >
           <div className="space-y-6">
              <h3 className="text-slate-500 font-black uppercase tracking-widest text-[10px] text-center">Unscramble the letters</h3>
              <div className="flex flex-wrap justify-center gap-2 md:gap-4">
                <AnimatePresence mode="popLayout">
                  {scrambledWord.split('').map((letter, i) => (
                    <motion.div 
                      key={`${targetWord}-${i}-${scrambledWord}`} 
                      initial={{ y: 20, opacity: 0, rotate: -10 }} 
                      animate={{ y: 0, opacity: 1, rotate: 0 }} 
                      transition={{ delay: i * 0.05, type: "spring", stiffness: 300 }}
                      className="w-10 h-14 md:w-16 md:h-20 bg-[#0f172a] rounded-xl md:rounded-2xl border-2 border-white/5 flex items-center justify-center text-2xl md:text-4xl font-black text-white shadow-xl shadow-rose-600/5 select-none"
                    >
                      {letter}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
           </div>

           <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6">
              <div className="relative group">
                <input 
                  type="text" 
                  value={guess} 
                  onChange={e => setGuess(e.target.value.toUpperCase())}
                  placeholder="Your Guess..."
                  className="w-full px-6 md:px-8 py-4 md:py-6 bg-[#0f172a] border-2 border-white/5 rounded-2xl md:rounded-3xl text-white font-black text-xl md:text-3xl text-center outline-none focus:border-rose-500 transition-all uppercase tracking-[0.2em] placeholder:text-slate-800"
                  autoFocus
                />
                <div className="absolute inset-0 rounded-3xl border-2 border-rose-500/20 pointer-events-none opacity-0 group-focus-within:opacity-100 transition-opacity" />
              </div>
              <button 
                type="submit" 
                className="w-full py-4 md:py-6 bg-rose-600 hover:bg-rose-500 text-white font-black rounded-2xl md:rounded-3xl transition-all shadow-xl shadow-rose-600/20 text-lg md:text-xl uppercase tracking-widest flex items-center justify-center gap-3"
              >
                <Send className="w-6 h-6" /> Confirm Guess
              </button>
           </form>

           <AnimatePresence>
             {gameOver && (
               <motion.div 
                 initial={{ opacity: 0, scale: 0.9, y: 20 }} 
                 animate={{ opacity: 1, scale: 1, y: 0 }} 
                 className={`p-6 md:p-10 rounded-[2rem] text-center space-y-6 ${win ? 'bg-emerald-600' : 'bg-rose-600'}`}
               >
                 <div className="space-y-2">
                    <h2 className="text-3xl md:text-4xl font-black text-white uppercase tracking-tighter">
                      {win ? 'Brilliant!' : 'Nice Try!'}
                    </h2>
                    <p className="text-white/80 font-bold text-lg md:text-xl italic">
                      {win ? `The word was ${targetWord}` : `The correct word was ${targetWord}`}
                    </p>
                 </div>
                 <button onClick={resetGame} className="w-full py-4 bg-white text-[#0f172a] font-black rounded-xl hover:bg-slate-100 transition-all shadow-xl text-sm uppercase tracking-widest">Play Next Word</button>
               </motion.div>
             )}
           </AnimatePresence>
        </motion.div>

      </div>
    </div>
  );
};

export default WordGuess;
