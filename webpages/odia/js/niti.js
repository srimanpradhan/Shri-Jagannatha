const PORTAL_STORAGE_KEY = "sri_mandira_portal_data_v1";
let backendLoaded = false;

const DEFAULT_NITI_ITEMS = [
  {
    id: "dwaraphita",
    title: "ଦ୍ୱାରଫିଟା",
    startTime: "--:--",
    endTime: "--:--",
    state: "live",
    photo: "../../../images/logo/srimandir.jpg",
    info: "ଶ୍ରୀମନ୍ଦିରର ମୁଖ୍ୟ ଦ୍ୱାର ଖୋଲାଯାଏ। ପୁଜାରୀମାନେ ଭଗବାନ ଶ୍ରୀଜଗନ୍ନାଥ, ବଳଭଦ୍ର ଓ ସୁଭଦ୍ରାଙ୍କ ଦର୍ଶନ ପାଇଁ ଦ୍ୱାର ଖୋଲନ୍ତି। ଏହା ଦିନର ପ୍ରଥମ ସେବା ଅଟେ।"
  },
  {
    id: "mangala_alati",
    title: "ମଙ୍ଗଳ ଆଳତି",
    startTime: "--:--",
    endTime: "--:--",
    state: "upcoming",
    photo: "../../../images/logo/srimandir.jpg",
    info: "ଭଗବାନ ଶ୍ରୀଜଗନ୍ନାଥ, ବଳଭଦ୍ର ଓ ସୁଭଦ୍ରାଙ୍କ ମଙ୍ଗଳ ଆଳତି କରାଯାଏ। ଏହା ହେଉଛି ଦିନର ପ୍ରଥମ ଆଳତି, ଯେଉଁଥିରେ ମନ୍ତ୍ରୋଚ୍ଚାର, ଘଣ୍ଟା ଓ ଶଂଖଧ୍ୱନି ସହିତ ଭଗବାନଙ୍କର ପୂଜା ହୁଏ।"
  },
  {
    id: "mailama_1",
    title: "ମଇଲମ",
    startTime: "--:--",
    endTime: "--:--",
    state: "pending",
    photo: "../../../images/logo/srimandir.jpg",
    info: "ମଙ୍ଗଳ ଆଳତି ପରେ ଭଗବାନ ଶ୍ରୀଜଗନ୍ନାଥ, ବଳଭଦ୍ର ଓ ସୁଭଦ୍ରାଙ୍କୁ ବିଶ୍ରାମ ଦିଆଯାଏ। ଏହି ସମୟରେ ସେବକମାନେ ଭଗବାନଙ୍କର ଶୃଙ୍ଗାର ଆଦିର ପ୍ରସ୍ତୁତି କରନ୍ତି। ଏହି ସେବାଟି ହେଉଛି ଭଗବାନଙ୍କର ଆନ୍ତରିକ ବିଶ୍ରାମ ଓ ଆଗାମୀ ପୂଜା ପୂର୍ବରୁ ହେଉଥିବା ପ୍ରସ୍ତୁତି ସମୟ।"
  },
  {
    id: "abakasha",
    title: "ଅବକାଶ",
    startTime: "--:--",
    endTime: "--:--",
    state: "pending",
    photo: "../../../images/logo/srimandir.jpg",
    info: "ଏହି ସମୟରେ ଭଗବାନ ଶ୍ରୀଜଗନ୍ନାଥ, ବଳଭଦ୍ର ଓ ସୁଭଦ୍ରାଙ୍କୁ ସ୍ନାନ କରାଯାଏ। ଦନ୍ତଧାବନ (ଦାନ୍ତ ସଫା କରିବା), ଜଳପାନ ଓ ଅନ୍ୟାନ୍ୟ ଦିନଚର୍ଯ୍ୟା କାର୍ଯ୍ୟ ପ୍ରତୀକାତ୍ମକ ଭାବେ ସମ୍ପନ୍ନ କରାଯାଏ। ଏହା ଭଗବାନଙ୍କର ବ୍ୟକ୍ତିଗତ ସକାଳ ଦିନଚର୍ଯ୍ୟା ଭାବେ ମନାଯାଏ।"
  },
  {
    id: "mailama_2",
    title: "ମଇଲମ",
    startTime: "--:--",
    endTime: "--:--",
    state: "pending",
    photo: "../../../images/logo/srimandir.jpg",
    info: "ଅବକାଶ ସେବା ପରେ ଭଗବାନଙ୍କୁ ପୁନର୍ବାର ବିଶ୍ରାମ ଦିଆଯାଏ। ଏହି ସମୟରେ ପୁଜାରୀମାନେ ଭଗବାନଙ୍କର ପୁରୁଣା ବସ୍ତ୍ର ବଦଳାଇ ନୂତନ ବସ୍ତ୍ର ପିନ୍ଧାନ୍ତି। ଏହି ସେବାକୁ ଭଗବାନଙ୍କ ଶୃଙ୍ଗାର ପାଇଁ ପ୍ରସ୍ତୁତି ଭାବେ ଦେଖାଯାଏ।"
  },
  {
    id: "besha_lagi",
    title: "ବେଶ ଲାଗି",
    startTime: "--:--",
    endTime: "--:--",
    state: "pending",
    photo: "../../../images/logo/srimandir.jpg",
    info: "ଏହି ସମୟରେ ଭଗବାନ ଶ୍ରୀଜଗନ୍ନାଥ, ବଳଭଦ୍ର ଓ ସୁଭଦ୍ରାଙ୍କୁ ଭବ୍ୟ ବସ୍ତ୍ର ଓ ଅଳଙ୍କାର ପିନ୍ଧାଯାଏ। ପୁଜାରୀମାନେ ଗଭୀର ଭକ୍ତି ଓ ସମ୍ମାନ ସହିତ ଭଗବାନଙ୍କ ଦିବ୍ୟ ଶୃଙ୍ଗାର କରନ୍ତି। ଏହି ସେବା ଭଗବାନଙ୍କ ଦିବ୍ୟ ରୂପକୁ ଭକ୍ତଙ୍କ ଦର୍ଶନ ଯୋଗ୍ୟ କରିବା ପାଇଁ କରାଯାଏ।"
  },
  {
    id: "rosha_homa",
    title: "ରୋଷ ହୋମ",
    startTime: "--:--",
    endTime: "--:--",
    state: "pending",
    photo: "../../../images/logo/srimandir.jpg",
    info: "ଏହା ଏକ ବିଶେଷ ଯଜ୍ଞୀୟ କ୍ରିୟା ଯାହା ମନ୍ଦିର ଭିତରେ ସମ୍ପନ୍ନ ହୁଏ। ଏଥିରେ ଅଗ୍ନିକୁ ଆହୁତି ଦିଆଯାଏ, ଯାହା ମନ୍ଦିର ପରିବେଶକୁ ଶୁଦ୍ଧ ଓ ପବିତ୍ର କରିଥାଏ। ଏହି ପରମ୍ପରା ବେଦିକ ପଦ୍ଧତିଅନୁଯାୟୀ ଚାଲିଥାଏ ଓ ଏହା ଭଗବାନଙ୍କ ସୁରକ୍ଷା ଓ ସମସ୍ତ ବ୍ରହ୍ମାଣ୍ଡର କଲ୍ୟାଣ ପାଇଁ କରାଯାଏ।"
  },
  {
    id: "surya_puja",
    title: "ସୂର୍ଯ୍ୟ ପୂଜା",
    startTime: "--:--",
    endTime: "--:--",
    state: "pending",
    photo: "../../../images/logo/srimandir.jpg",
    info: "ଏହି ସମୟରେ ଭଗବାନ ଶ୍ରୀଜଗନ୍ନାଥଙ୍କ ସମ୍ମୁଖରେ ସୂର୍ଯ୍ୟଦେବଙ୍କ ପୂଜା କରାଯାଏ। ପୁଜାରୀମାନେ ବେଦମନ୍ତ୍ର ସହିତ ସୂର୍ଯ୍ୟଙ୍କୁ ଅର୍ଘ୍ୟ ଦେଇଥାନ୍ତି, ଯାହା ଦ୍ୱାରା ଭଗବାନଙ୍କୁ ଉର୍ଜା ଓ ପ୍ରକାଶ ଦେଇଥିବା ସୂର୍ଯ୍ୟଙ୍କ ପ୍ରତି କୃତଜ୍ଞତା ଜଣାଯାଏ। ଏହି ପୂଜା ପ୍ରକୃତି ଓ ବ୍ରହ୍ମାଣ୍ଡୀୟ ଶକ୍ତିମାନ୍ୟଙ୍କ ପ୍ରତି ସମ୍ମାନର ପ୍ରତୀକ ଭାବେ ମନାଯାଏ।"
  },
  {
    id: "dwarapala_puja",
    title: "ଦ୍ୱାରପାଳ ପୂଜା",
    startTime: "--:--",
    endTime: "--:--",
    state: "pending",
    photo: "../../../images/logo/srimandir.jpg",
    info: "ଏହି ସମୟରେ ମନ୍ଦିର ଦ୍ୱାରର ସୁରକ୍ଷା କରୁଥିବା ଦେବତା, ଅର୍ଥାତ୍ ଜୟ, ବିଜୟ ଏବଂ ମା' ତୋରଣ ଲକ୍ଷ୍ମୀଙ୍କ ପରି ଦ୍ୱାରପାଳମାନଙ୍କର ପୂଜା କରାଯାଏ। ଏହି ସେବା ମନ୍ଦିରର ସୁରକ୍ଷା ବ୍ୟବସ୍ଥା ଓ ଦିବ୍ୟତାକୁ ସମ୍ମାନ ଦେବା ପାଇଁ କରାଯାଏ। ଦ୍ୱାରପାଳମାନଙ୍କୁ ପୁଷ୍ପ, ଜଳ ଓ ମନ୍ତ୍ର ଦ୍ୱାରା ଶ୍ରଦ୍ଧାପୂର୍ବକ ପୂଜା କରାଯାଏ ଏବଂ ମା' ତୋରଣ ଲକ୍ଷ୍ମୀକୁ ସାଢ଼ୀ ପିନ୍ଧାଇ, ପୁଷ୍ପ ଦ୍ୱାରା ସଜାଇ ଦିଆଯାଏ।"
  },
  {
    id: "gopala_ballabha",
    title: "ଗୋପାଳ ବଲ୍ଲଭ",
    startTime: "--:--",
    endTime: "--:--",
    state: "pending",
    photo: "../../../images/logo/srimandir.jpg",
    info: "ଏହି ସେବା ଭଗବାନ୍ ଶ୍ରୀଜଗନ୍ନାଥଙ୍କର ପ୍ରଭାତକାଳୀନ ଭୋଜନ ସେବା ଅଟେ। ଏଥିରେ ଭଗବାନ୍‌ଙ୍କୁ ଫଳ, ଦୁଧ, ଦହି, ଲାଭା, ଖଜୁରି, ନଡିଆ, ଖୀର ଇତ୍ୟାଦି ହାଲୁକା ଓ ସାଦା ପଦାର୍ଥ ଅର୍ପଣ କରାଯାଏ। ଏହି ସେବା ଭଗବାନଙ୍କୁ ବାଳ ଗୋପାଳ ରୂପେ ଭୋଜନ କରୁଥିବାର ଭାବନାରେ କରାଯାଏ। ଏହାକୁ ଭଗବାନଙ୍କ ପ୍ରେମପୂର୍ଣ୍ଣ ଅହାର ବୋଲି ମନାଯାଏ।"
  },
  {
    id: "sakala_dhupa",
    title: "ସକାଳ ଧୂପ",
    startTime: "--:--",
    endTime: "--:--",
    state: "pending",
    photo: "../../../images/logo/srimandir.jpg",
    info: "ଏହା ଭଗବାନ୍ ଶ୍ରୀଜଗନ୍ନାଥଙ୍କ ଦିନର ମୁଖ୍ୟ ଭୋଗ ସେବା ଅଟେ। ଏହି ସମୟରେ ଭଗବାନ୍‌ଙ୍କୁ ବିଭିନ୍ନ ପ୍ରକାରର ବ୍ୟଞ୍ଜନ ଅର୍ପଣ କରାଯାଏ, ଯାହାକୁ \"ସକାଳ ଧୂପ ଭୋଗ\" ବୋଲି କୁହାଯାଏ। ଏଥିରେ ଚାଉଳ, ଡାଲି, ତରକାରୀ, ମିଠା ଇତ୍ୟାଦି ପାରମ୍ପରିକ ଓ ଶୁଦ୍ଧ ବ୍ୟଞ୍ଜନ ଅନ୍ତର୍ଭୁକ୍ତ। ଭୋଗ ଅର୍ପଣ ପରେ ମନ୍ଦିରରେ ମଧୁର ଧୂପ ଓ ଦୀପ ସହିତ ବିଶେଷ ପୂଜା କରାଯାଏ।"
  },
  {
    id: "mailama_3",
    title: "ମଇଲମ",
    startTime: "--:--",
    endTime: "--:--",
    state: "pending",
    photo: "../../../images/logo/srimandir.jpg",
    info: "ସକାଳ ଧୂପ ଭୋଗ ପରେ ଭଗବାନ୍‌ଙ୍କୁ କିଛି ସମୟ ପାଇଁ ବିଶ୍ରାମ ଦିଆଯାଏ। ଏହି ସମୟରେ ପୁଜାରୀମାନେ ଭଗବାନ୍‌ଙ୍କ ବସ୍ତ୍ର ପରିବର୍ତ୍ତନ କରନ୍ତି ଏବଂ ତାଙ୍କୁ ପୁନଃ ତାଜାପନ୍ନ କରିବା ପାଇଁ ଆବଶ୍ୟକ ସେବା ସମ୍ପାଦନ କରନ୍ତି। ଏହି ସେବା, ଭଗବାନ୍‌ଙ୍କ ବିଶ୍ରାମ ଓ ପରବର୍ତ୍ତୀ ପୂଜା ପାଇଁ ପ୍ରସ୍ତୁତି ନିମନ୍ତେ କରାଯାଏ।"
  },
  {
    id: "bhoga_mandapa",
    title: "ଭୋଗ ମଣ୍ଡପ",
    startTime: "--:--",
    endTime: "--:--",
    state: "pending",
    photo: "../../../images/logo/srimandir.jpg",
    info: "ଏହି ସମୟରେ ଭଗବାନ୍ ଶ୍ରୀଜଗନ୍ନାଥଙ୍କ ପାଇଁ \"ଭୋଗମଣ୍ଡପ\" ନାମକ ବିଶେଷ ସ୍ଥାନରେ ଏକ ଭବ୍ୟ ଏବଂ ବିସ୍ତୃତ ଭୋଗ ଅର୍ପଣ କରାଯାଏ। ଏହି ଭୋଗ ସାଧାରଣ ଭକ୍ତମାନେ ପାଇଁ ମଧ୍ୟ ଅର୍ପଣ ସ୍ୱରୂପ ଥାଏ, ଯାହା ପରେ ମହାପ୍ରସାଦ ରୂପେ ବଣ୍ଟନ କରାଯାଏ। ଭୋଗମଣ୍ଡପ ସେବାରେ ବହୁ ପରିମାଣରେ ବିଭିନ୍ନ ପ୍ରକାର ବ୍ୟଞ୍ଜନ ଯଥା ଖେଚୁଡ଼ି, ଡାଲି, ତରକାରୀ, ମିଠା ଇତ୍ୟାଦି ଅନ୍ତର୍ଭୁକ୍ତ ଥାଏ। ଏହି ସେବା ଅତ୍ୟନ୍ତ ଶ୍ରଦ୍ଧା ଓ ବିଧିପୂର୍ବକ ସମ୍ପନ୍ନ କରାଯାଏ।"
  },
  {
    id: "madhyahna_dhupa",
    title: "ମଧ୍ୟାହ୍ନ ଧୂପ",
    startTime: "--:--",
    endTime: "--:--",
    state: "pending",
    photo: "../../../images/logo/srimandir.jpg",
    info: "ଏହା ଶ୍ରୀମନ୍ଦିରର ସବୁଠୁ ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ ଏବଂ ବ୍ୟାପକ ଭୋଗ ସେବା। ଏହି ସମୟରେ ଭଗବାନ ଶ୍ରୀଜଗନ୍ନାଥ, ବଳଭଦ୍ର ଓ ସୁଭଦ୍ରାଙ୍କୁ ମଧ୍ୟାହ୍ନର ପ୍ରଧାନ ଭୋଗ ଅର୍ପିତ କରାଯାଏ। ଭୋଗରେ ଅନେକ ଶୁଦ୍ଧ ଶାକାହାରୀ ବ୍ୟଞ୍ଜନ ଥାଏ, ଯାହା ପାରମ୍ପରିକ ପ୍ରଣାଳୀ ଅନୁଯାୟୀ ମନ୍ଦିରର ରୋସୋଇଘରରେ ପକାଯାଏ। ଏହି ସେବା ସମୟରେ ମନ୍ତ୍ରୋଚ୍ଚାର, ଧୂପ, ଦୀପ ଓ ପୂଜା ବିଧି ସହିତ ଭଗବାନଙ୍କୁ ଭୋଗ ଅର୍ପଣ କରାଯାଏ। ଏହି ସେବା ପରେ ଭଗବାନ ବିଶ୍ରାମ କରନ୍ତି।"
  },
  {
    id: "sandhya_alati",
    title: "ସନ୍ଧ୍ୟା ଆଳତି",
    startTime: "--:--",
    endTime: "--:--",
    state: "pending",
    photo: "../../../images/logo/srimandir.jpg",
    info: "ଏହି ସେବା ହେଉଛି ଭଗବାନ୍‍ ଶ୍ରୀଜଗନ୍ନାଥ, ବଳଭଦ୍ର ଓ ସୁଭଦ୍ରା ଠାକୁରାଣୀଙ୍କ ଦିନ ଶେଷ ଆଳତି। ସନ୍ଧ୍ୟା ବେଳେ ଦୀପ, ଧୂପ, ଶଂଖ ଓ ଘଂଟା ଧ୍ୱନି ସହ ଭଗବାନଙ୍କ ଭବ୍ୟ ଆଳତି କରାଯାଏ। ଏହି ଆଳତି ଦିନବ୍ୟାପୀ ସେବାର ସମାପନର ଭାବନା ସହ ହୁଏ ଏବଂ ଭଗବାନଙ୍କୁ ପୁନଃ ଭକ୍ତଙ୍କ ଦର୍ଶନ ପାଇଁ ଶୃଙ୍ଗାର କରାଯାଏ। ଏହି ସମୟରେ ମନ୍ଦିରର ପରିବେଶ ଅତ୍ୟନ୍ତ ଭକ୍ତିମୟ ଓ ଶାନ୍ତିପୂର୍ଣ୍ଣ ହୁଏ।"
  },
  {
    id: "sandhya_dhupa",
    title: "ସନ୍ଧ୍ୟା ଧୂପ",
    startTime: "--:--",
    endTime: "--:--",
    state: "pending",
    photo: "../../../images/logo/srimandir.jpg",
    info: "ଏହି ସେବାରେ ଭଗବାନ ଶ୍ରୀଜଗନ୍ନାଥ, ବଳଭଦ୍ର ଓ ସୁଭଦ୍ରାଙ୍କୁ ସନ୍ଧ୍ୟା ସମୟର ଭୋଗ ଅର୍ପଣ କରାଯାଏ। ଏଥିରେ ଭିନ୍ନ ଭିନ୍ନ ପ୍ରକାରର ଖାଦ୍ୟ ପଦାର୍ଥ — ଭାତ, ଡାଲି, ତରକାରୀ ଓ ମିଠା ଦିଆଯାଏ। ଏହି ସମୟରେ ଧୂପ, ଦୀପ ଓ ମନ୍ତ୍ରୋଚ୍ଚାର ସହିତ ପୂଜା ପୂର୍ଣ୍ଣ କରାଯାଏ। ଏହା ଦିନର ଶେଷ ଭୋଗ ସେବା ବୋଲି ଗଣାଯାଏ ଏବଂ ଏହା ପରେ ଭଗବାନଙ୍କୁ ବିଶ୍ରାମ ପାଇଁ ନିଆଯାଏ।"
  },
  {
    id: "mailama_chandana",
    title: "ମଇଲମ ଓ ଚନ୍ଦନ ଲାଗି",
    startTime: "--:--",
    endTime: "--:--",
    state: "pending",
    photo: "../../../images/logo/srimandir.jpg",
    info: "ସନ୍ଧ୍ୟା ଧୂପ ପରେ ଭଗବାନଙ୍କୁ ବିଶ୍ରାମ ପାଇଁ ପ୍ରସ୍ତୁତ କରାଯାଏ। ଏହି ସେବାରେ ଭଗବାନ ଶ୍ରୀଜଗନ୍ନାଥ, ବଳଭଦ୍ର ଓ ସୁଭଦ୍ରାଙ୍କ ପୋଷାକ ପରିବର୍ତ୍ତନ କରାଯାଏ ଓ ତାଙ୍କୁ ଶୀତଳତା ଦେବା ପାଇଁ ଚନ୍ଦନ ଲେପ ଲଗାଯାଏ। ଏହି ସେବା ଭଗବାନଙ୍କୁ ଶାନ୍ତି ଓ ବିଶ୍ରାମ ଦେବା ଉଦ୍ଦେଶ୍ୟରେ କରାଯାଏ। ଏହା ପରେ ଭଗବାନଙ୍କୁ ରାତି ବିଶ୍ରାମ ପୂର୍ବରୁ ଶେଷ ଭୋଗ ଅର୍ପଣ କରାଯାଏ।"
  },
  {
    id: "bada_singhara_besha",
    title: "ବଡ଼ ସିଂହାର ବେଶ",
    startTime: "--:--",
    endTime: "--:--",
    state: "pending",
    photo: "../../../images/logo/srimandir.jpg",
    info: "ଏହା ଦିନର ଶେଷ ଓ ସବୁଠୁ ଭବ୍ୟ ଶୃଙ୍ଗାର ସେବା ଅଟେ। ଏହି ସମୟରେ ଭଗବାନ ଶ୍ରୀଜଗନ୍ନାଥ, ବଳଭଦ୍ର ଓ ସୁଭଦ୍ରାଙ୍କୁ ରତ୍ନ ଜଡିତ ବସ୍ତ୍ର, ଆଭୂଷଣ, ଫୁଲମାଳା ଓ ଚନ୍ଦନ ଓଡ଼ାଇ ବହୁତ ଶୋଭାମୟ ଭାବେ ଶୃଙ୍ଗାର କରାଯାଏ। ଏହାକୁ \"ବଡ଼ ସିଂହାର ବେଶ\" କୁହାଯାଏ, ଯାହା ଭଗବାନଙ୍କ ଦିବ୍ୟ ଓ ରାଜସିକ ସ୍ୱରୂପ ଅଟେ। ଏହି ଶୃଙ୍ଗାର ବିଶେଷ ମନ୍ତ୍ର ଓ ଭକ୍ତି ଭାବରେ ସମ୍ପନ୍ନ ହୁଏ, ଏବଂ ଏହା ପରେ ଭଗବାନଙ୍କୁ ରାତ୍ରି ବିଶ୍ରାମ ପାଇଁ ପ୍ରସ୍ତୁତ କରାଯାଏ।"
  },
  {
    id: "bada_singhara_dhupa",
    title: "ବଡ଼ ସିଂହାର ଧୂପ",
    startTime: "--:--",
    endTime: "--:--",
    state: "pending",
    photo: "../../../images/logo/srimandir.jpg",
    info: "ବଡ଼ ସିଂହାର ବେଶ ପରେ ଭଗବାନ ଶ୍ରୀଜଗନ୍ନାଥ, ବଳଭଦ୍ର ଓ ସୁଭଦ୍ରାଙ୍କୁ ଦିନର ଶେଷ ଭୋଗ ଅର୍ପିତ କରାଯାଏ, ଯାହାକୁ ବଡ଼ ସିଂହାର ଧୂପ ବୋଲି କୁହାଯାଏ। ଏହି ସେବାରେ ସ୍ବାଦିଷ୍ଟ ଓ ଶୁଦ୍ଧ ବ୍ୟଞ୍ଜନ ଭଗବାନଙ୍କୁ ଅର୍ପିତ ହୁଏ। ଧୂପ, ଦୀପ ଓ ମନ୍ତ୍ର ସହିତ ପୂଜା କରି ଭଗବାନଙ୍କୁ ପୂର୍ଣ୍ଣ ଶ୍ରଦ୍ଧା ସହିତ ଭୋଗ ଦିଆଯାଏ। ଏହା ଦିନର ଶେଷ ପୂଜା ଅଟେ। ଏହା ପରେ ଭଗବାନ ରାତିରେ ଶୟନ ପାଇଁ ନିଜ ଶୟନସ୍ଥଳକୁ ଯାଆନ୍ତି।"
  },
  {
    id: "khataseja_pahuda",
    title: "ଖଟସେଜ ଲାଗି ଓ ପହୁଡ଼",
    startTime: "--:--",
    endTime: "--:--",
    state: "pending",
    photo: "../../../images/logo/srimandir.jpg",
    info: "ଏହା ଦିନର ଶେଷ ସେବା ଯେଉଁଥିରେ ଭଗବାନ ଶ୍ରୀଜଗନ୍ନାଥ, ବଳଭଦ୍ର ଓ ସୁଭଦ୍ରାଙ୍କ ଶୟନ ବିଗ୍ରହଙ୍କୁ ଭଣ୍ଡାର ଘରରୁ ରତ୍ନବେଦୀକୁ ଆଣି ଶ୍ରୀଜଗନ୍ନାଥଙ୍କ ନିକଟରେ ରଖାଯାଏ। ଭଗବାନଙ୍କ ଶୟନ ପାଇଁ ଖଟ ପ୍ରସ୍ତୁତ କରାଯାଏ। ଏହି ସେବାକୁ \"ଖଟସେଜ ଲାଗି\" ବୋଲାଯାଏ, ଏବଂ \"ପହୁଡ଼\" ର ଅର୍ଥ ହେଉଛି ଭଗବାନଙ୍କର ବିଶ୍ରାମ। ପୁଜାରୀମାନେ ଭଗବାନଙ୍କୁ ରାତ୍ରି ବିଶ୍ରାମ ପାଇଁ ବିଧିପୂର୍ବକ ଶୟନ କରାନ୍ତି। ମନ୍ତ୍ରୋଚ୍ଚାର, ଶାନ୍ତି ପାଠ ଓ ଶୟନଗୀତ ସହିତ ଭଗବାନଙ୍କୁ ବିଶ୍ରାମ ଦିଆଯାଏ। ଏହା ପରେ ମନ୍ଦିରର ଦ୍ୱାର ବନ୍ଦ କରାଯାଏ ଏବଂ ସେବା କାର୍ଯ୍ୟ ସମାପ୍ତ ହୁଏ।"
  }
];

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function normalizeCachedItem(item, idx) {
  if (window.PortalAPI && window.PortalAPI.mapNitiItemFromApi) {
    return window.PortalAPI.mapNitiItemFromApi(item, idx);
  }
  const startTime = item.startTime || (item.startH ? `${item.startH}:${item.startM || "00"} ${item.startP || ""}`.trim() : "--:--");
  const endTime = item.endTime || (item.endH ? `${item.endH}:${item.endM || "00"} ${item.endP || ""}`.trim() : "--:--");
  const state = item.state || (item.status === "ଚାଲୁଅଛି" ? "live" : (item.status === "ଆଗାମୀ" ? "upcoming" : (item.status === "ସମ୍ପୂର୍ଣ୍ଣ" ? "done" : "pending")));
  return {
    id: item.id || `niti_${idx}`,
    title: item.title || "ନୀତି",
    startTime,
    endTime,
    state,
    photo: item.photo || "../../../images/logo/srimandir.jpg",
    info: item.info || item.infoHtml || ""
  };
}

function loadFallbackItems() {
  try {
    const raw = localStorage.getItem(PORTAL_STORAGE_KEY);
    if (!raw) return DEFAULT_NITI_ITEMS;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.niti) && parsed.niti.length) {
      return parsed.niti.map(normalizeCachedItem).filter(Boolean);
    }
    return DEFAULT_NITI_ITEMS;
  } catch (_) {
    return DEFAULT_NITI_ITEMS;
  }
}

function getStateMeta(state) {
  if (state === "live") {
    return {
      rowClass: "is-live",
      pillClass: "pill-live",
      pillLabel: "ଚାଲୁଅଛି",
      iconClass: "fa-solid fa-play"
    };
  }
  if (state === "upcoming") {
    return {
      rowClass: "",
      pillClass: "pill-upcoming",
      pillLabel: "ଆଗାମୀ",
      iconClass: "fa-regular fa-clock"
    };
  }
  if (state === "done") {
    return {
      rowClass: "is-done",
      pillClass: "pill-done",
      pillLabel: "ସମ୍ପୂର୍ଣ୍ଣ",
      iconClass: "fa-solid fa-check"
    };
  }
  return {
    rowClass: "",
    pillClass: "pill-pending",
    pillLabel: "ଅପେକ୍ଷାରତ",
    iconClass: "fa-solid fa-check"
  };
}

const ODIA_DIGITS = ["୦", "୧", "୨", "୩", "୪", "୫", "୬", "୭", "୮", "୯"];
function toOdiaNum(val) {
  return String(val ?? "").replace(/\d/g, (d) => ODIA_DIGITS[Number(d)]);
}

function formatScheduleDate(rawDate) {
  const value = String(rawDate || "").trim();
  if (!value) return "--:--";
  const match = value.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/);
  if (!match) return toOdiaNum(value);
  return toOdiaNum(`${match[3].padStart(2, "0")}/${match[2].padStart(2, "0")}/${match[1]}`);
}

function readStoredNitiDate() {
  try {
    const raw = localStorage.getItem(PORTAL_STORAGE_KEY);
    if (!raw) return "";
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed.nitiDate === "string" ? parsed.nitiDate.trim() : "";
  } catch (_) {
    return "";
  }
}

function extractBackendDate(items) {
  if (!Array.isArray(items)) return "";
  for (const item of items) {
    const raw = item && (item.scheduleDate || item.nitiDate || item.date);
    if (raw && String(raw).trim()) return String(raw).trim();
  }
  return "";
}

let backendNitiDate = "";

const timelineListEl = document.getElementById("nitiTimelineList");
const nitiDateTextEl = document.getElementById("nitiDateText");
const nitiModalBackdrop = document.getElementById("nitiModalBackdrop");
const nitiModalTitle = document.getElementById("nitiModalTitle");
const nitiModalPhoto = document.getElementById("nitiModalPhoto");
const nitiModalInfo = document.getElementById("nitiModalInfo");
const nitiModalClose = document.getElementById("nitiModalClose");
const nitiModalOk = document.getElementById("nitiModalOk");

function renderNitiDate(rawDateOverride) {
  if (!nitiDateTextEl) return;
  const span = nitiDateTextEl.querySelector("span") || nitiDateTextEl;
  const rawDate = rawDateOverride !== undefined
    ? rawDateOverride
    : (backendNitiDate || readStoredNitiDate());
  span.textContent = `ତାରିଖ: ${formatScheduleDate(rawDate)}`;
}

let currentItems = [];
let userHasScrolled = false;
let hasAutoScrolled = false;

const EMPTY_NITI_MESSAGE = "ବର୍ତ୍ତମାନ କୌଣସି ନୀତି ଚାଲୁ ନାହିଁ।";

function markUserScrolled() {
  userHasScrolled = true;
}

window.addEventListener("touchstart", markUserScrolled, { passive: true, once: true });
window.addEventListener("wheel", markUserScrolled, { passive: true, once: true });
window.addEventListener("keydown", markUserScrolled, { passive: true, once: true });

function scrollToCurrentNiti() {
  if (hasAutoScrolled || userHasScrolled || !timelineListEl) return;
  const liveRow = timelineListEl.querySelector(".timeline-row.is-live");
  if (!liveRow) return;
  hasAutoScrolled = true;
  const doScroll = () => {
    if (userHasScrolled) return;
    if (typeof liveRow.scrollIntoView === "function") {
      liveRow.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };
  if (typeof requestAnimationFrame === "function") {
    requestAnimationFrame(() => requestAnimationFrame(doScroll));
  } else {
    doScroll();
  }
}

function renderNitiLoadingSkeleton(count = 4) {
  currentItems = [];
  if (!timelineListEl) return;
  timelineListEl.setAttribute("aria-busy", "true");
  const rows = [];
  for (let i = 0; i < count; i++) {
    rows.push(`
      <div class="timeline-row sj-skeleton-row" aria-hidden="true">
        <div class="node-col">
          <span class="sj-skeleton-block sj-skeleton-circle"></span>
        </div>
        <div class="niti-item-box sj-skeleton-card">
          <div class="niti-item-top">
            <span class="sj-skeleton-block sj-skeleton-title"></span>
            <span class="sj-skeleton-block sj-skeleton-pill"></span>
          </div>
          <div class="niti-time-line">
            <span class="sj-skeleton-block sj-skeleton-line"></span>
            <span class="sj-skeleton-block sj-skeleton-line is-short"></span>
          </div>
        </div>
        <div class="right-mark-col">
          <span class="sj-skeleton-block sj-skeleton-circle is-sm"></span>
        </div>
      </div>
    `);
  }
  timelineListEl.innerHTML = rows.join("");
}

function renderNitiEmpty(message) {
  currentItems = [];
  if (!timelineListEl) return;
  timelineListEl.removeAttribute("aria-busy");
  timelineListEl.innerHTML = `<p class="empty-state-message" role="status">${escapeHtml(message)}</p>`;
}

function extractPlainInfo(item) {
  const raw = item.info !== undefined ? item.info : (item.infoHtml || "");
  return String(raw)
    .replace(/\{\{term:([a-zA-Z0-9_-]+)\}\}/g, "$1")
    .replace(/<[^>]*>/g, "");
}

function openNitiPopup(item) {
  nitiModalTitle.textContent = item.title || "ନୀତି ବିବରଣୀ";
  nitiModalPhoto.src = (item.photo && item.photo.trim()) ? item.photo.trim() : "../../../images/logo/srimandir.jpg";
  nitiModalPhoto.alt = item.title || "ନୀତି ଫଟୋ";
  nitiModalInfo.textContent = extractPlainInfo(item);

  nitiModalBackdrop.classList.add("show");
  document.body.style.overflow = "hidden";
}

function closeNitiPopup() {
  nitiModalBackdrop.classList.remove("show");
  document.body.style.overflow = "";
}

function renderNitiTimeline(itemsOverride, emptyMessage) {
  if (emptyMessage) {
    renderNitiEmpty(emptyMessage);
    return;
  }

  const items = Array.isArray(itemsOverride) ? itemsOverride : [];
  if (!items.length) {
    renderNitiEmpty(EMPTY_NITI_MESSAGE);
    return;
  }

  currentItems = items;
  if (timelineListEl) timelineListEl.removeAttribute("aria-busy");

  timelineListEl.innerHTML = currentItems.map((item, idx) => {
    const meta = getStateMeta(item.state);
    const safeId = escapeHtml(item.id || `niti_${idx}`);
    const safeTitle = escapeHtml(item.title || "");
    const safeStart = escapeHtml((item.startTime && String(item.startTime).trim()) || "--:--");
    const safeEnd = escapeHtml((item.endTime && String(item.endTime).trim()) || "--:--");
    return `
      <div class="timeline-row ${meta.rowClass}">
        <div class="node-col">
          <span class="step-badge">${idx + 1}</span>
        </div>

        <button type="button" class="niti-item-box" data-niti-id="${safeId}">
          <div class="niti-item-top">
            <h3 class="niti-item-title">${safeTitle}</h3>
            <span class="niti-pill ${meta.pillClass}">${meta.pillLabel}</span>
          </div>

          <div class="niti-time-line">
            <span><i class="fa-regular fa-clock"></i> ଆରମ୍ଭ ସମୟ: ${safeStart}</span>
            <span><i class="fa-regular fa-hourglass-half"></i> ସମାପନ ସମୟ: ${safeEnd}</span>
          </div>
        </button>

        <div class="right-mark-col">
          <span class="right-status-icon"><i class="${meta.iconClass}"></i></span>
        </div>
      </div>
    `;
  }).join("");

  timelineListEl.querySelectorAll(".niti-item-box").forEach((btn) => {
    btn.addEventListener("click", function () {
      const targetId = this.getAttribute("data-niti-id");
      const found = currentItems.find((x, i) => String(x.id || `niti_${i}`) === targetId);
      if (found) openNitiPopup(found);
    });
  });

  scrollToCurrentNiti();
}

async function loadNitiFromBackend() {
  const api = window.PortalAPI;
  if (!api) {
    backendLoaded = false;
    backendNitiDate = "";
    renderNitiDate();
    renderNitiEmpty(EMPTY_NITI_MESSAGE, false);
    return;
  }
  const isOccasional = window.location.hash === "#occasional";
  const segment = isOccasional ? "occasional" : ((document.documentElement.getAttribute("lang") || "or").toLowerCase());
  const res = await api.getPublishedNitiItems(segment);
  if (res && res.ok && Array.isArray(res.data) && res.data.length > 0) {
    backendLoaded = true;
    backendNitiDate = extractBackendDate(res.data);
    renderNitiDate();
    const mapped = res.data.map((item, idx) => api.mapNitiItemFromApi(item, idx)).filter(Boolean);
    if (mapped.length > 0) {
      renderNitiTimeline(mapped);
      return;
    }
  }
  backendLoaded = false;
  backendNitiDate = "";
  renderNitiDate();
  renderNitiEmpty(EMPTY_NITI_MESSAGE, false);
}

nitiModalClose.addEventListener("click", closeNitiPopup);
nitiModalOk.addEventListener("click", closeNitiPopup);
nitiModalBackdrop.addEventListener("click", function (e) {
  if (e.target === nitiModalBackdrop) closeNitiPopup();
});

document.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && nitiModalBackdrop.classList.contains("show")) {
    closeNitiPopup();
  }
});

window.addEventListener("storage", function (e) {
  if (e.key === PORTAL_STORAGE_KEY || e.key === null) {
    if (!backendNitiDate) renderNitiDate();
  }
});

window.addEventListener("hashchange", function () {
  hasAutoScrolled = false;
  userHasScrolled = false;
  loadNitiFromBackend();
});

window.addEventListener("DOMContentLoaded", function () {
  renderNitiDate();
  renderNitiLoadingSkeleton(4);
  loadNitiFromBackend();
});
