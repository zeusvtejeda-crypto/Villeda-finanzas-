// Datos del rediseño de Happy Smiles. Cada texto va como [inglés, español].
// Fuentes: happysmilesla.com y las fichas de Google Maps (consultadas el 27 dic 2026).
const UP = 'https://happysmilesla.com/wp-content/uploads/';

export const BRAND = {
  name: 'Happy Smiles',
  email: 'happysmilesla@gmail.com',
  instagram: 'https://www.instagram.com/happysmiles_la/',
  facebook: 'https://www.facebook.com/HappysmilesLA/',
  verse: ['John 3:16', 'Juan 3:16'],
  googleTag: '', // ID de Google (G-... o GTM-...) cuando la clínica lo entregue
  // Verificación de Cloudflare (Turnstile) del formulario. Llave PÚBLICA: esta es la de prueba (siempre aprueba).
  // Para la real: crear el widget en Cloudflare, ponerla aquí y guardar la secreta en Cloudflare como TURNSTILE_SECRET.
  turnstile: '1x00000000000000000000AA',
};

const semana = (d, o, c) => ({ d, o, c });
export const OFFICES = [
  {
    id: 'los-angeles', city: 'Los Angeles', name: ['Los Angeles, Western Avenue', 'Los Ángeles, avenida Western'],
    gname: 'Happy Smiles', street: '1655 S Western Ave, Suite C', locality: 'Los Angeles', zip: '90006',
    place: ['2nd floor of Western Plaza Shopping Center, at Western and Venice', 'Segundo piso de Western Plaza Shopping Center, en Western y Venice'],
    phone: '(323) 529-0002', tel: '+13235290002', rating: '4.9', reviews: '1,727',
    hours: [semana(['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'], '09:00', '18:00'), semana(['Su'], '08:00', '18:00')],
    hoursText: [[['Monday to Saturday', 'Lunes a sábado'], ['9 AM to 6 PM', '9 a. m. a 6 p. m.']], [['Sunday', 'Domingo'], ['8 AM to 6 PM', '8 a. m. a 6 p. m.']]],
    lat: 34.0429157, lng: -118.3101701, cid: '0x80c2b93daeb2d383:0x4946d04389d681a8',
    photos: [
      { src: UP + '2021/06/9.jpg', w: 1080, h: 1080, alt: ['Waiting room with chairs and a view of the front desk', 'Sala de espera con vista a la recepción'] },
      { src: UP + '2021/06/13.jpg', w: 1080, h: 1080, alt: ['Treatment room with dental chair', 'Consultorio con sillón dental'] },
    ],
  },
  {
    id: 'lynwood', city: 'Lynwood', name: ['Lynwood, Plaza Mexico', 'Lynwood, Plaza México'],
    gname: 'Happy Smiles Dental Plaza Mexico', street: '11215 Long Beach Blvd #1002', locality: 'Lynwood', zip: '90262',
    place: ['Ground floor of Plaza Mexico, between Skechers and Yogurtland', 'Planta baja de Plaza México, entre Skechers y Yogurtland'],
    phone: '(323) 515-1088', tel: '+13235151088', rating: '4.9', reviews: '690',
    hours: [semana(['Mo', 'Tu', 'We', 'Th', 'Fr'], '09:00', '19:00'), semana(['Sa', 'Su'], '08:00', '16:00')],
    hoursText: [[['Monday to Friday', 'Lunes a viernes'], ['9 AM to 7 PM', '9 a. m. a 7 p. m.']], [['Saturday and Sunday', 'Sábado y domingo'], ['8 AM to 4 PM', '8 a. m. a 4 p. m.']]],
    lat: 33.9290862, lng: -118.2129292, cid: '0x80c2cbe8094a7f19:0xdb0b350dc378c42f',
    photos: [],
  },
  {
    id: 'whittier', city: 'Whittier', name: ['Whittier, La Pico Plaza', 'Whittier, La Pico Plaza'],
    gname: 'Happy Smiles Dental Whittier', street: '9150 Painter Ave #105A', locality: 'Whittier', zip: '90602',
    place: ['Ground floor of La Pico Plaza', 'Planta baja de La Pico Plaza'],
    phone: '(562) 378-0200', tel: '+15623780200', rating: '5.0', reviews: '465',
    hours: [semana(['Mo', 'Tu', 'We', 'Th', 'Fr'], '09:00', '19:00'), semana(['Sa', 'Su'], '08:00', '16:00')],
    hoursText: [[['Monday to Friday', 'Lunes a viernes'], ['9 AM to 7 PM', '9 a. m. a 7 p. m.']], [['Saturday and Sunday', 'Sábado y domingo'], ['8 AM to 4 PM', '8 a. m. a 4 p. m.']]],
    lat: 33.9535367, lng: -118.0417995, cid: '0x80c2d3b0a84eb4cd:0xfe1a0eaee506ea4c',
    photos: [],
  },
];

export const PHOTOS = {
  hero: { src: UP + '2021/06/equipohappy.jpg', w: 1080, h: 1080, alt: ['Happy Smiles front desk with the blue Happy Smiles wall', 'Recepción de Happy Smiles con su muro azul'] },
  visit: { src: UP + '2021/06/7.jpg', w: 1080, h: 1080, alt: ['Waiting area next to the check-in desk', 'Área de espera junto al mostrador de registro'] },
  founders: { src: UP + '2026/10/founders.jpg', w: 349, h: 431, alt: ['The founders of Happy Smiles Dental at a desk', 'Los fundadores de Happy Smiles Dental en su escritorio'] },
};

const dr = (id, name, role, file, lead) => ({ id, name, role, lead, photo: UP + file });
export const DOCTORS = [
  dr('rachel-dardon', 'Dr. Rachel Juarez Dardon, DDS', ['Founder and cosmetic dentist', 'Fundadora y dentista cosmética'], '2026/10/dr-rachel.jpg', true),
  dr('ellen-lee', 'Dr. Ellen Lee', ['Orthodontist', 'Ortodoncista'], '2026/12/DR-ELLEN-LEE-ORTHODONTIST.jpg'),
  dr('methab-warya', 'Dr. Methab Warya', ['Orthodontist', 'Ortodoncista'], '2026/12/Dr-Methab-Warya-Orthodontist.jpg'),
  dr('lilian-yousefian', 'Dr. Lilian Yousefian, DDS', ['Children’s dentist', 'Dentista para niños'], '2026/10/DR-YOUSEFIAN.jpg'),
  dr('alan-lavian', 'Dr. Alan Lavian, DDS', ['Implants and dental surgery', 'Implantes y cirugía dental'], '2026/10/DR-ALAN-LAVIAN.jpg'),
  dr('craig-nakamatsu', 'Dr. Craig Nakamatsu', ['Endodontist', 'Endodoncista'], '2021/07/craig.jpg'),
  dr('zena-saklawi', 'Dr. Zena Saklawi, DDS', ['General dentist', 'Dentista general'], '2026/10/DR-ZENA.jpg'),
  dr('alan-toscano', 'Dr. Alan Toscano, DDS', ['General dentist', 'Dentista general'], '2026/10/DR-ALAN.jpg'),
  dr('chris-cheong', 'Dr. Chris Cheong, DDS', ['Dentist', 'Dentista'], '2026/10/DR-CHRIS.jpg'),
  dr('keane-young', 'Dr. Keane Young, DDS', ['Dentist', 'Dentista'], '2023/02/DR-YOUNG3.png'),
  dr('melika-haghighi', 'Dr. Melika Haghighi, DDS', ['Dentist', 'Dentista'], '2026/10/DR-MELIKA.jpg'),
  dr('victoria-chiu', 'Dr. Victoria Chiu, DDS', ['Dentist', 'Dentista'], '2022/01/dr04.jpg'),
];

const st = (name, role, file) => ({ name, role, photo: UP + '2026/10/' + file });
export const STAFF = [
  st('Israel F.', ['Office operations lead', 'Jefe de operaciones de oficina'], 'israel.jpg'),
  st('Karla S.', ['Lead dental assistant', 'Jefa de asistentes dentales'], 'karla-s.jpg'),
  st('Nanxy', ['Dental assistant supervisor', 'Encargada de asistentes dentales'], 'nanxy.jpg'),
  st('Javier G.', ['Patient experience coordinator', 'Coordinador de experiencia del paciente'], 'javier.jpg'),
  st('Michelle G.', ['Communications and relations lead', 'Jefa de comunicaciones y relaciones'], 'michelle-g.jpg'),
  st('Evelyn B.', ['Dental assistant', 'Asistente dental'], 'evelyn.jpg'),
  st('Cristy G.', ['Sterilization technician', 'Técnica en esterilización'], 'Cristy-G.jpg'),
];

const img = (file, w, h, alt, pos) => ({ src: UP + file, w, h, alt, pos });
export const TREATMENTS = [
  {
    slug: 'braces-invisalign', icon: 'braces', team: ['ellen-lee', 'methab-warya'],
    name: ['Braces and Invisalign', 'Frenos e Invisalign'],
    line: ['Straighter teeth for children and adults.', 'Dientes alineados para niños y adultos.'],
    what: ['Orthodontics moves teeth into a healthier position. Happy Smiles offers traditional braces and Invisalign clear aligners, for children and adults.', 'La ortodoncia mueve los dientes a una posición más sana. Happy Smiles ofrece frenos tradicionales y alineadores transparentes Invisalign, para niños y adultos.'],
    benefits: [['Teeth that line up are easier to brush and floss', 'Los dientes alineados se limpian mejor'], ['A better fit between upper and lower teeth', 'Mejor mordida entre arriba y abajo'], ['Clear aligners are hard to notice', 'Los alineadores casi no se notan']],
    steps: [['Consultation and exam', 'Consulta y revisión'], ['X-rays and photos or a scan', 'Radiografías y fotos o escaneo'], ['Your plan, timing and payment options', 'Tu plan, tiempos y opciones de pago'], ['Regular adjustment visits', 'Citas de ajuste'], ['Retainers to keep the result', 'Retenedores para conservar el resultado']],
    expect: ['Some pressure for a few days after an adjustment is normal. How long treatment takes depends on your case.', 'Es normal sentir presión unos días después de cada ajuste. La duración depende de cada caso.'],
    faq: [[['Am I too old for braces?', '¿Ya estoy grande para usar frenos?'], ['Many adults straighten their teeth. An exam shows whether your teeth and gums are ready.', 'Muchos adultos alinean sus dientes. La revisión indica si tus dientes y encías están listos.']], [['Braces or Invisalign?', '¿Frenos o Invisalign?'], ['It depends on your bite and your routine. Aligners must be worn most of the day, while braces stay on. An orthodontist explains both.', 'Depende de tu mordida y tu rutina. Los alineadores se usan casi todo el día y los frenos van fijos. El ortodoncista te explica ambos.']]],
    image: img('2021/05/IMAGE10.jpg', 955, 579, ['Traditional braces beside a clear aligner', 'Frenos tradicionales junto a un alineador transparente']),
  },
  {
    slug: 'dental-implants', icon: 'implant', team: ['alan-lavian'],
    name: ['Dental implants', 'Implantes dentales'],
    line: ['A fixed replacement for missing teeth.', 'Un reemplazo fijo para los dientes que faltan.'],
    what: ['An implant is a small post placed in the jawbone that holds a replacement tooth or a bridge.', 'Un implante es un pequeño poste que se coloca en el hueso y sostiene un diente de reemplazo o un puente.'],
    benefits: [['Stays in place when you eat and talk', 'No se mueve al comer ni al hablar'], ['Does not depend on the teeth next to it', 'No depende de los dientes de al lado'], ['Looks and works much like a natural tooth', 'Se ve y funciona parecido a un diente natural']],
    steps: [['Exam and imaging', 'Revisión e imágenes'], ['Placing the implant', 'Colocación del implante'], ['Healing while the bone bonds to it, often several months', 'Cicatrización mientras el hueso se une, a menudo varios meses'], ['Fitting the crown or bridge', 'Colocación de la corona o puente']],
    expect: ['Your dentist first checks bone, gums and general health to confirm you are a candidate. You get aftercare instructions.', 'Primero se revisan hueso, encías y salud general para confirmar que eres candidato. Recibes indicaciones de cuidado.'],
    faq: [[['Does placing an implant hurt?', '¿Duele ponerse un implante?'], ['It is done with local anesthetic. Some soreness afterwards is common and your dentist tells you how to manage it.', 'Se hace con anestesia local. Es común tener molestia después y tu dentista te indica cómo manejarla.']], [['How long does it take?', '¿Cuánto tarda?'], ['Usually several months from placement to final tooth. Your plan gives the estimate for your case.', 'Normalmente varios meses desde la colocación hasta el diente final. Tu plan da el estimado de tu caso.']]],
    image: img('2021/07/implantheader.jpg', 1920, 720, ['Model showing a dental implant beside natural teeth', 'Modelo que muestra un implante junto a dientes naturales'], '18% center'),
  },
  {
    slug: 'teeth-whitening', icon: 'sparkle', team: ['rachel-dardon'],
    name: ['Teeth whitening', 'Blanqueamiento dental'],
    line: ['A brighter smile, done at the office.', 'Una sonrisa más blanca, hecha en el consultorio.'],
    what: ['In-office whitening lightens stains on natural teeth with professional supervision.', 'El blanqueamiento en consultorio aclara manchas de los dientes naturales con supervisión profesional.'],
    benefits: [['Supervised by dental professionals', 'Supervisado por profesionales'], ['Your teeth and gums are checked first', 'Antes se revisan dientes y encías'], ['Advice to keep the shade longer', 'Consejos para que el tono dure más']],
    steps: [['Exam of teeth and gums', 'Revisión de dientes y encías'], ['Cleaning if needed', 'Limpieza si hace falta'], ['Whitening in the chair', 'Blanqueamiento en el sillón'], ['Care tips at home', 'Cuidados en casa']],
    expect: ['Temporary sensitivity is common. Crowns, fillings and veneers do not change color.', 'La sensibilidad temporal es común. Coronas, rellenos y carillas no cambian de color.'],
    faq: [[['How long does it last?', '¿Cuánto dura?'], ['It depends on coffee, tea, tobacco and daily care.', 'Depende del café, el té, el tabaco y el cuidado diario.']], [['Does it work on crowns?', '¿Blanquea las coronas?'], ['No. Whitening only changes natural teeth.', 'No. Solo aclara dientes naturales.']]],
    image: img('2021/07/whiteheader.jpg', 1920, 720, ['Woman smiling with white teeth', 'Mujer sonriendo con dientes blancos'], '12% center'),
  },
  {
    slug: 'dentures', icon: 'denture', team: [],
    name: ['Dentures', 'Dentaduras'],
    line: ['Get your smile and your bite back.', 'Recupera tu sonrisa y tu mordida.'],
    what: ['Dentures are removable replacement teeth, either full or partial.', 'Las dentaduras son dientes de reemplazo removibles, completas o parciales.'],
    benefits: [['Helps you chew and speak again', 'Ayudan a masticar y hablar'], ['Supports your lips and cheeks', 'Dan soporte a labios y mejillas'], ['Full or partial options', 'Opciones completas o parciales']],
    steps: [['Exam and plan', 'Revisión y plan'], ['Impressions and measurements', 'Impresiones y medidas'], ['Try-in and adjustments', 'Prueba y ajustes'], ['Delivery and follow-up', 'Entrega y seguimiento']],
    expect: ['It can take a few weeks to get used to them, and small adjustments are normal.', 'Acostumbrarse puede tardar unas semanas y es normal hacer pequeños ajustes.'],
    faq: [[['Can implants hold a denture?', '¿Una dentadura se puede sujetar con implantes?'], ['In many cases, yes. Ask during your consultation.', 'En muchos casos sí. Pregunta en tu consulta.']], [['How do I clean them?', '¿Cómo se limpian?'], ['Brush them daily with a soft brush and denture cleaner, and take them out at night unless your dentist says otherwise.', 'Cepíllalas a diario con un cepillo suave y limpiador, y quítalas de noche salvo que tu dentista indique otra cosa.']]],
    image: img('2021/05/IMAGE07.jpg', 955, 579, ['Smiling woman holding a denture', 'Mujer sonriendo con una dentadura en la mano']),
  },
  {
    slug: 'dental-crowns', icon: 'crown', team: [],
    name: ['Dental crowns', 'Coronas dentales'],
    line: ['Cover and protect a damaged tooth.', 'Cubre y protege un diente dañado.'],
    what: ['A crown is a custom cap that covers a tooth that is cracked, worn or weakened.', 'Una corona es una funda hecha a la medida para un diente roto, desgastado o debilitado.'],
    benefits: [['Restores shape and strength', 'Devuelve forma y fuerza'], ['Fitted to your bite', 'Ajustada a tu mordida'], ['Protects a tooth after a root canal', 'Protege el diente después de un tratamiento de canal']],
    steps: [['Exam and X-ray', 'Revisión y radiografía'], ['Shaping the tooth', 'Preparación del diente'], ['Impression or scan and a temporary crown', 'Impresión o escaneo y corona temporal'], ['Fitting the final crown', 'Colocación de la corona final']],
    expect: ['It usually takes two visits. Some sensitivity can happen while the temporary crown is on.', 'Suelen ser dos citas. Puede haber sensibilidad mientras usas la temporal.'],
    faq: [[['Crown or filling?', '¿Corona o relleno?'], ['A filling repairs a small area. A crown covers the whole tooth when more support is needed.', 'Un relleno repara una parte pequeña. La corona cubre todo el diente cuando necesita más soporte.']], [['How do I take care of it?', '¿Cómo la cuido?'], ['Brush and floss it like any tooth and keep your checkups.', 'Cepíllala y usa hilo dental como con cualquier diente y acude a tus revisiones.']]],
    image: img('2021/05/IMAGE01.jpg', 955, 579, ['Close-up of a healthy smile', 'Acercamiento a una sonrisa sana']),
  },
  {
    slug: 'root-canal', icon: 'root', team: ['craig-nakamatsu'],
    name: ['Root canal treatment', 'Tratamiento de canal'],
    line: ['Relieve pain and keep your natural tooth.', 'Quita el dolor y conserva tu diente.'],
    what: ['Endodontic treatment removes infected or inflamed tissue inside a tooth, then cleans and seals it.', 'El tratamiento de canal quita el tejido infectado o inflamado de dentro del diente, lo limpia y lo sella.'],
    benefits: [['Treats the source of the pain', 'Trata la causa del dolor'], ['Keeps your own tooth', 'Conservas tu propio diente'], ['Helps stop the infection from spreading', 'Ayuda a frenar la infección']],
    steps: [['Exam and X-ray', 'Revisión y radiografía'], ['Numbing the area', 'Anestesia local'], ['Cleaning and shaping the canals', 'Limpieza de los conductos'], ['Sealing and restoring, often with a crown', 'Sellado y restauración, a menudo con corona']],
    expect: ['It is done with local anesthetic. Tenderness for a few days is common. Call the office if swelling or pain gets worse.', 'Se hace con anestesia local. Es común la sensibilidad unos días. Llama si la inflamación o el dolor empeoran.'],
    faq: [[['Is it painful?', '¿Duele?'], ['The area is numbed, so the treatment feels similar to a filling for most people.', 'La zona se duerme y para la mayoría se siente parecido a un relleno.']], [['Do I need a crown afterwards?', '¿Necesito corona después?'], ['Often, especially on back teeth. Your dentist tells you after the exam.', 'A menudo, sobre todo en muelas. Tu dentista te lo dice tras la revisión.']]],
    image: img('2021/05/IMAGE05.jpg', 955, 579, ['Endodontic instrument held with gloved hands', 'Instrumento para tratamiento de canal en manos con guantes']),
  },
  {
    slug: 'pediatric-dentistry', icon: 'child', team: ['lilian-yousefian'],
    name: ['Pediatric dentistry', 'Dentista para niños'],
    line: ['Gentle care for your kids, close to home.', 'Atención con cariño para tus hijos, cerca de casa.'],
    what: ['Dental care for children: checkups, cleanings, prevention and treatment.', 'Atención dental para niños: revisiones, limpiezas, prevención y tratamiento.'],
    benefits: [['Early checkups catch problems sooner', 'Revisar temprano detecta problemas a tiempo'], ['Children learn that the dentist is not scary', 'Los niños aprenden que el dentista no da miedo'], ['Parents get brushing and diet advice', 'Los papás reciben consejos de cepillado y dieta']],
    steps: [['Meeting the dentist', 'Conocer a la doctora'], ['Gentle exam', 'Revisión con calma'], ['Cleaning and fluoride if recommended', 'Limpieza y flúor si se recomienda'], ['Tips for home', 'Consejos para casa']],
    expect: ['A favorite toy can help. Each step is explained in words children understand.', 'Un juguete favorito puede ayudar. Cada paso se explica con palabras que los niños entienden.'],
    faq: [[['When should the first visit be?', '¿Cuándo debe ser la primera visita?'], ['Dental associations advise a first visit by age one, or within six months of the first tooth.', 'Las asociaciones dentales aconsejan la primera visita antes del año o seis meses después del primer diente.']], [['Can I stay with my child?', '¿Puedo acompañar a mi hijo?'], ['Ask when you book and the office will explain how visits work.', 'Pregunta al hacer la cita y la oficina te explica cómo es la visita.']]],
    image: img('2021/06/especialistas01.jpg', 1920, 720, ['Girl smiling during a dental checkup', 'Niña sonriendo en una revisión dental'], '6% center'),
  },
  {
    slug: 'oral-surgery', icon: 'tooth', team: ['alan-lavian'],
    name: ['Oral surgery', 'Cirugía oral'],
    line: ['Extractions, wisdom teeth and surgical care.', 'Extracciones, muelas del juicio y cirugía.'],
    what: ['Surgical care such as impacted wisdom teeth, complex extractions, biopsies and sinus lifts before implants.', 'Cirugías como muelas del juicio retenidas, extracciones complejas, biopsias y elevación de seno antes de implantes.'],
    benefits: [['Treats impacted or painful teeth', 'Trata dientes retenidos o que duelen'], ['Can prepare the jaw for implants', 'Puede preparar el hueso para implantes'], ['Clear aftercare instructions', 'Indicaciones claras de cuidado']],
    steps: [['Consultation and imaging', 'Consulta e imágenes'], ['Anesthesia plan', 'Plan de anestesia'], ['The procedure', 'El procedimiento'], ['Aftercare and follow-up', 'Cuidados y seguimiento']],
    expect: ['Swelling and soreness for a few days are common. Follow your aftercare sheet and call if something worries you.', 'Es común tener inflamación y molestia unos días. Sigue tus indicaciones y llama si algo te preocupa.'],
    faq: [[['Do wisdom teeth always need removal?', '¿Siempre hay que sacar las muelas del juicio?'], ['No. It depends on their position and whether they cause problems.', 'No. Depende de su posición y de si causan problemas.']], [['What should I tell the dentist?', '¿Qué debo avisar?'], ['Your medicines, allergies and health conditions, especially blood thinners.', 'Tus medicinas, alergias y enfermedades, sobre todo si tomas anticoagulantes.']]],
    image: img('2021/05/IMAGE02.jpg', 955, 579, ['Patient during a dental examination', 'Paciente durante una revisión dental']),
  },
  {
    slug: 'facial-cosmetics', icon: 'face', team: [],
    name: ['Facial cosmetics', 'Estética facial'],
    line: ['Anti-wrinkle treatment and fillers.', 'Tratamiento antiarrugas y rellenos.'],
    what: ['Cosmetic injectable treatments, such as Botox for frown lines, crow’s feet and chin lines, and dermal fillers.', 'Tratamientos estéticos inyectables, como Botox para líneas del entrecejo, patas de gallo y mentón, y rellenos.'],
    benefits: [['Softens the look of expression lines', 'Suaviza las líneas de expresión'], ['Short appointments', 'Citas cortas'], ['A plan based on your face and goals', 'Un plan según tu rostro y lo que buscas']],
    steps: [['Consultation and health questions', 'Consulta y preguntas de salud'], ['Goals and risks', 'Objetivos y riesgos'], ['Treatment', 'Aplicación'], ['Follow-up', 'Seguimiento']],
    expect: ['Results are temporary and vary from person to person. Your provider reviews possible side effects before treatment.', 'Los resultados son temporales y varían según la persona. Antes se revisan los posibles efectos secundarios.'],
    faq: [[['Who should avoid it?', '¿Quién no debe aplicárselo?'], ['Tell your provider if you are pregnant or breastfeeding, have a neuromuscular condition or take blood thinners.', 'Avisa si estás embarazada o amamantando, tienes una enfermedad neuromuscular o tomas anticoagulantes.']], [['How long does it last?', '¿Cuánto dura?'], ['Anti-wrinkle results usually last a few months.', 'El efecto antiarrugas suele durar algunos meses.']]],
    image: img('2021/05/IMAGE03.jpg', 955, 579, ['Cosmetic injection near the eye', 'Aplicación estética cerca del ojo']),
  },
];

export const NEEDS = [
  { t: ['A checkup or cleaning', 'Revisión o limpieza'], d: ['Start with an exam. The dentist looks at your teeth and gums and tells you what they need, if anything.', 'Empieza con una revisión. El dentista ve tus dientes y encías y te dice qué necesitan.'], service: 'checkup' },
  { t: ['A brighter smile', 'Una sonrisa más blanca'], d: ['In-office whitening, after checking that your teeth and gums are healthy.', 'Blanqueamiento en consultorio, después de revisar que dientes y encías estén sanos.'], service: 'teeth-whitening' },
  { t: ['Straighter teeth', 'Alinear mis dientes'], d: ['Traditional braces or Invisalign, for children and adults.', 'Frenos tradicionales o Invisalign, para niños y adultos.'], service: 'braces-invisalign' },
  { t: ['Replace missing teeth', 'Reponer dientes'], d: ['Implants are fixed in place. Dentures come out. An exam shows which suits you.', 'Los implantes van fijos y las dentaduras se quitan. La revisión indica qué te conviene.'], service: 'dental-implants', also: 'dentures' },
  { t: ['Care for my child', 'Atención para mi hijo'], d: ['Checkups and treatment with our children’s dentist.', 'Revisiones y tratamiento con nuestra dentista para niños.'], service: 'pediatric-dentistry' },
  { t: ['Talk with a dentist', 'Hablar con un dentista'], d: ['Not sure what you need? Request a consultation and ask your questions.', '¿No sabes qué necesitas? Pide una consulta y resuelve tus dudas.'], service: 'not-sure' },
  { t: ['Paying for treatment', 'Cómo pagar'], d: ['Interest-free financing and care for patients without insurance.', 'Financiamiento sin intereses y atención sin seguro dental.'], service: '', href: '#financing' },
];

export const VISIT = [
  [['Request your visit', 'Pide tu cita'], ['Call an office or send the form.', 'Llama a una oficina o envía el formulario.']],
  [['We confirm the time', 'Confirmamos la hora'], ['The office calls or texts you back.', 'La oficina te llama o te escribe.']],
  [['Check in', 'Regístrate'], ['Arrive a few minutes early and sign in at the front desk.', 'Llega unos minutos antes y regístrate en recepción.']],
  [['Exam and questions', 'Revisión y preguntas'], ['A dentist examines your teeth and listens to what brought you in.', 'Un dentista revisa tus dientes y escucha lo que te trae.']],
  [['Your plan and costs', 'Tu plan y costos'], ['Options, timing and payment are explained before anything starts.', 'Antes de empezar te explican opciones, tiempos y pago.']],
  [['Treatment and follow-up', 'Tratamiento y seguimiento'], ['Begin when you are ready, with clear next steps.', 'Empiezas cuando quieras, con los siguientes pasos claros.']],
];

export const BENEFITS = [
  [['Free first consultation', 'Primera consulta gratis'], ['With a quote for your case', 'Con estimado del costo de tu caso']],
  [['0% interest up to 24 months', '0% de interés hasta 24 meses'], ['Payment plans for treatment', 'Planes de pago para tu tratamiento']],
  [['No insurance? Come in', '¿Sin seguro dental? Ven'], ['Uninsured patients are welcome', 'Atendemos a pacientes sin seguro dental']],
  [['English and Spanish', 'Inglés y español'], ['Ask in the language you prefer', 'Pregunta en el idioma que prefieras']],
];

export const FAQ = [
  [['First visit', 'Primera visita'], [
    [['What happens at my first visit?', '¿Qué pasa en mi primera visita?'], ['You sign in, a dentist examines your teeth and listens to your concerns, and you get a plan with its cost before treatment starts.', 'Te registras, un dentista revisa tus dientes y escucha tus dudas, y recibes un plan con su costo antes de empezar.']],
    [['Is the first consultation free?', '¿La primera consulta es gratis?'], ['Happy Smiles advertises a free first consultation, including for patients without insurance. Confirm the details when you book.', 'Happy Smiles anuncia la primera consulta gratis, también para pacientes sin seguro dental. Confirma los detalles al hacer la cita.']],
    [['What should I bring?', '¿Qué debo llevar?'], ['A photo ID, your insurance card if you have one, a list of your medicines and any recent dental X-rays.', 'Identificación con foto, tu tarjeta del seguro si tienes, la lista de tus medicinas y radiografías recientes.']],
  ]],
  [['Cost and insurance', 'Costos y seguro'], [
    [['Do you offer payment plans?', '¿Tienen planes de pago?'], ['Yes. Financing at 0% interest for up to 24 months is advertised. The office explains approval and terms.', 'Sí. Se ofrece financiamiento sin intereses hasta 24 meses. La oficina explica la aprobación y condiciones.']],
    [['I do not have insurance. Can I come?', 'No tengo seguro. ¿Puedo ir?'], ['Yes. Uninsured patients are welcome, and costs are explained before treatment.', 'Sí. Atendemos sin seguro dental y te explicamos los costos antes del tratamiento.']],
    [['Do you take my insurance?', '¿Aceptan mi seguro?'], ['Call your office with the name of your plan and they will check it.', 'Llama a tu oficina con el nombre de tu plan y lo revisan.']],
  ]],
  [['Offices and language', 'Oficinas e idioma'], [
    [['Where are your offices?', '¿Dónde están?'], ['On Western Avenue in Los Angeles, in Plaza Mexico in Lynwood and in La Pico Plaza in Whittier.', 'En la avenida Western de Los Ángeles, en Plaza México en Lynwood y en La Pico Plaza en Whittier.']],
    [['Are you open on weekends?', '¿Abren en fin de semana?'], ['All three offices list Saturday and Sunday hours. Hours differ by office and on holidays.', 'Las tres oficinas publican horario sábado y domingo. Cambia según la oficina y en días festivos.']],
    [['Do you speak Spanish?', '¿Hablan español?'], ['Yes. You can ask for English or Spanish.', 'Sí. Puedes pedir atención en inglés o español.']],
    [['Are the offices wheelchair accessible?', '¿Tienen acceso para silla de ruedas?'], ['Google lists a wheelchair-accessible entrance at all three offices.', 'Google indica entrada accesible para silla de ruedas en las tres oficinas.']],
  ]],
  [['Treatments', 'Tratamientos'], [
    [['Do you see children?', '¿Atienden niños?'], ['Yes. There is pediatric dentistry and orthodontics for children and adults.', 'Sí. Hay dentista para niños y ortodoncia para niños y adultos.']],
  ]],
];

// Videos propios de la clínica (en Cloudflare R2, con dominio propio; r2.dev es solo para pruebas). Vacío = no se muestra nada.
// Formato: { src: 'https://media.su-dominio.com/recorrido.mp4', poster: 'https://…/recorrido.jpg', title: ['Office tour', 'Recorrido'] }
export const VIDEOS = [];

// Textos legales: cada sección es [título, párrafos] y cada texto va como [inglés, español].
const who = (office, email) => [['Who we are', 'Quiénes somos'], [
  [`Happy Smiles Dental has offices in Los Angeles, Lynwood and Whittier, California. Reach us at ${email}, ${office.phone} or ${office.street}, ${office.locality}, CA ${office.zip}.`,
    `Happy Smiles Dental tiene oficinas en Los Ángeles, Lynwood y Whittier, California. Contáctanos en ${email}, ${office.phone} o ${office.street}, ${office.locality}, CA ${office.zip}.`]]];

export const PRIVACY = ({ demo, form, check, analytics, office, email }) => [
  who(office, email),
  [['What you give us', 'Qué datos nos das'], [
    form ? ['If you request an appointment: the office, how and when to reach you, your name, your phone number and the reason for your visit. Please leave medical details out.',
      'Si pides una cita: la oficina, cómo y cuándo contactarte, tu nombre, tu teléfono y el motivo de la visita. No escribas detalles médicos.']
      : ['This website has no forms. If you call, the office takes your details then.', 'Este sitio no tiene formularios. Si llamas, la oficina toma tus datos en ese momento.'],
    ...(demo ? [['In this demo your details are not sent or saved.', 'En esta demo tus datos no se envían ni se guardan.']] : []),
    ['We use what you give us to arrange your appointment and reply to you.', 'Usamos lo que nos das para programar tu cita y responderte.']]],
  ...(check ? [[['Security check', 'Verificación de seguridad'], [
    ['To stop bots and abuse, the appointment form uses Cloudflare Turnstile. While you use the form, Cloudflare checks technical signals from your browser and device; see the <a href="https://www.cloudflare.com/turnstile-privacy-policy/" rel="noopener">Turnstile Privacy Addendum</a>. When you press send, the check code is sent to our server to confirm it.',
      'Para frenar bots y abusos, el formulario de citas usa Cloudflare Turnstile. Mientras usas el formulario, Cloudflare revisa señales técnicas de tu navegador y dispositivo; consulta el <a href="https://www.cloudflare.com/turnstile-privacy-policy/" rel="noopener">anexo de privacidad de Turnstile</a>. Al enviar, el código de la verificación llega a nuestro servidor para confirmarlo.']]]] : []),
  [['Cookies', 'Cookies'], [
    ['This website uses cookies and similar storage in your browser.', 'Este sitio usa cookies y almacenamiento similar en tu navegador.'],
    ['The Google map of each office may set Google cookies when it loads, and Google may use them to recognize your visits across sites.', 'El mapa de Google de cada oficina puede poner cookies de Google al cargar, y Google puede usarlas para reconocer tus visitas en distintos sitios.'],
    ['Your browser also saves your language choice, that you closed the cookie notice and, until you close the tab, the office you are viewing. Our hosting and security provider may use cookies needed for security.', 'Tu navegador también guarda el idioma que elegiste, que cerraste el aviso de cookies y, hasta que cierres la pestaña, la oficina que estás viendo. Nuestro proveedor de alojamiento y seguridad puede usar cookies necesarias para la seguridad.'],
    ...(analytics ? [['We also use Google measurement tools, which set cookies to count visits.', 'También usamos herramientas de medición de Google, que ponen cookies para contar visitas.']] : []),
    ['You can delete or block cookies in your browser settings. Some map features may then stop working. This website does not change its behavior for Do Not Track signals.', 'Puedes borrar o bloquear las cookies en la configuración de tu navegador; algunas funciones de los mapas podrían dejar de servir. Este sitio no cambia su comportamiento con la señal “No rastrear”.']]],
  [['Other companies', 'Otras empresas'], [
    ['Maps and directions come from Google and Apple. News and videos are on Instagram and Facebook. Their own privacy policies apply when you use them.', 'Los mapas y las rutas son de Google y Apple. Las novedades y videos están en Instagram y Facebook. Al usarlos aplican sus propias políticas.']]],
  ...(demo ? [[['Counting in this demo', 'Conteo en esta demo'], [
    ['This demo counts taps on call buttons: which button, language, phone or computer, and the time, kept for one year. It stores no names or phone numbers. Your IP address is kept for up to one hour to prevent abuse.', 'Esta demo cuenta los toques en los botones de llamar: qué botón, idioma, celular o computadora y la hora, y lo guarda un año. No guarda nombres ni teléfonos. Tu dirección IP se conserva hasta una hora para evitar abusos.'],
    ['The hosting of this demo also counts visits with Cloudflare Web Analytics, which does not use cookies.', 'El alojamiento de esta demo también cuenta visitas con Cloudflare Web Analytics, que no usa cookies.']]]] : []),
  [['Health information', 'Información de salud'], [
    ['This website is not for sharing medical information. To learn how the office handles your health information, ask for its Notice of Privacy Practices.', 'Este sitio no es para compartir información médica. Para saber cómo maneja la oficina tu información de salud, pide su Aviso de Prácticas de Privacidad.']]],
  [['Your choices', 'Tus opciones'], [
    [`To see, correct or delete what you sent through this website, write to ${email} or call ${office.phone}. A parent or guardian should request visits for children.`,
      `Para ver, corregir o borrar lo que enviaste por este sitio, escribe a ${email} o llama al ${office.phone}. Las citas de menores las pide su padre, madre o tutor.`],
    ['If this policy changes, the new date appears on this page.', 'Si esta política cambia, la nueva fecha aparece en esta página.']]],
];

export const TERMS = ({ demo, office, email }) => [
  [['About these terms', 'Sobre estos términos'], [
    ['This website shares information about Happy Smiles Dental. By using it you accept these terms. If you do not agree, please do not use it.', 'Este sitio comparte información de Happy Smiles Dental. Al usarlo aceptas estos términos. Si no estás de acuerdo, no lo uses.']]],
  [['Not medical advice', 'No es consejo médico'], [
    ['The content is general information, not a diagnosis or a treatment recommendation. Using this website does not make you a patient. A dentist needs to examine you.', 'El contenido es información general, no un diagnóstico ni una recomendación de tratamiento. Usar este sitio no te hace paciente. Un dentista necesita revisarte.']]],
  [['Emergencies', 'Emergencias'], [
    ['Do not use this website for emergencies. If you have trouble breathing or swallowing, heavy bleeding or a serious injury, call 911.', 'No uses este sitio para emergencias. Si te cuesta respirar o tragar, tienes sangrado abundante o un golpe serio, llama al 911.']]],
  [['Appointments', 'Citas'], [
    ['A request is not a confirmed appointment until the office confirms the day and time with you.', 'Una solicitud no es una cita confirmada hasta que la oficina confirme contigo día y hora.'],
    ...(demo ? [['In this demo no request reaches the office.', 'En esta demo ninguna solicitud llega a la oficina.']] : [])]],
  [['Prices, offers and insurance', 'Precios, promociones y seguros'], [
    ['The office confirms prices, offers, insurance and financing. Nothing on this website is a quote or a promise of coverage or results.', 'La oficina confirma precios, promociones, seguros y financiamiento. Nada de este sitio es una cotización ni una promesa de cobertura o resultados.']]],
  [['Accuracy', 'Exactitud'], [
    ['Hours, ratings, services and staff can change. Ratings appear as Google Maps showed them on the date noted. Please confirm with the office.', 'Los horarios, calificaciones, servicios y personal pueden cambiar. Las calificaciones aparecen como las mostraba Google Maps en la fecha indicada. Confírmalo con la oficina.']]],
  [['Content and use', 'Contenido y uso'], [
    ['Texts, photos and logos belong to Happy Smiles or their owners; do not copy or reuse them without written permission. Do not misuse the website or try to disrupt it.', 'Los textos, fotos y logotipos son de Happy Smiles o de sus dueños; no los copies ni reutilices sin permiso por escrito. No hagas mal uso del sitio ni intentes dañarlo.']]],
  [['Other websites', 'Otros sitios'], [
    ['Links to maps and social networks have their own terms.', 'Los enlaces a mapas y redes sociales tienen sus propios términos.']]],
  [['Changes and law', 'Cambios y ley aplicable'], [
    ['We may update these terms; the new date appears on this page. California law applies.', 'Podemos actualizar estos términos; la nueva fecha aparece en esta página. Se aplican las leyes de California.']]],
  [['Contact', 'Contacto'], [
    [`${email}, ${office.phone}, ${office.street}, ${office.locality}, CA ${office.zip}.`, `${email}, ${office.phone}, ${office.street}, ${office.locality}, CA ${office.zip}.`]]],
];
