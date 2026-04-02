/**
 * WhatsApp Business API Service for Visit CRM
 * Sends template messages via Meta WhatsApp Business API
 * Uses "Mudrabase Team" number for visit notifications
 */

const WHATSAPP_API_URL = process.env.WHATSAPP_API_BASE_URL || 'https://graph.facebook.com/v19.0';
const TEAM_PHONE_NUMBER_ID = process.env.WHATSAPP_TEAM_PHONE_NUMBER_ID || '';
const ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN || '';

export interface WhatsAppResponse {
  success: boolean;
  messageId?: string;
  error?: string;
}

interface TemplateComponent {
  type: 'body' | 'header' | 'button';
  parameters: Array<{ type: 'text'; text: string }>;
}

/**
 * Validate Indian mobile number (10 digits, starts with 6-9)
 */
export const validateMobileNumber = (mobile: string): { valid: boolean; error?: string } => {
  if (!mobile) return { valid: false, error: 'मोबाइल नंबर खाली है' };
  const cleaned = mobile.replace(/\D/g, '');
  const digits = cleaned.startsWith('91') && cleaned.length === 12 ? cleaned.slice(2) : cleaned;
  if (digits.length !== 10) return { valid: false, error: `मोबाइल नंबर ${digits.length} अंकों का है, 10 अंक होने चाहिए` };
  if (!/^[6-9]/.test(digits)) return { valid: false, error: 'मोबाइल नंबर 6, 7, 8 या 9 से शुरू होना चाहिए' };
  if (/^(\d)\1{9}$/.test(digits)) return { valid: false, error: 'अमान्य मोबाइल नंबर' };
  return { valid: true };
};

const formatPhoneNumber = (mobile: string): string => {
  const cleaned = mobile.replace(/\D/g, '');
  if (cleaned.startsWith('91') && cleaned.length === 12) return cleaned;
  if (cleaned.length === 10) return `91${cleaned}`;
  return cleaned;
};

const CATEGORY_HINDI: Record<string, string> = {
  residential: 'रेसिडेंशियल (घरेलू)',
  commercial: 'कमर्शियल (व्यापारिक)',
  industrial: 'इंडस्ट्रियल (औद्योगिक)',
  government: 'सरकारी',
};

const SYSTEM_TYPE_HINDI: Record<string, string> = {
  on_grid: 'ऑन-ग्रिड',
  off_grid: 'ऑफ-ग्रिड',
  hybrid: 'हाइब्रिड',
  atta_chakki: 'आटा चक्की',
};

const PROJECT_TYPE_HINDI: Record<string, string> = {
  new_installation: 'नया इंस्टॉलेशन',
  upgrade: 'अपग्रेड',
  maintenance: 'मेंटेनेंस',
  repair: 'रिपेयर',
  consultation: 'परामर्श',
  survey: 'सर्वे',
};

/**
 * Send WhatsApp template message via Mudrabase Team number
 */
export const sendWhatsAppTemplate = async (
  to: string,
  templateName: string,
  components: TemplateComponent[],
  language: string = 'hi'
): Promise<WhatsAppResponse> => {
  if (!TEAM_PHONE_NUMBER_ID || !ACCESS_TOKEN) {
    console.warn('WhatsApp credentials not configured');
    return { success: false, error: 'WhatsApp credentials not configured' };
  }

  const validation = validateMobileNumber(to);
  if (!validation.valid) return { success: false, error: validation.error };

  try {
    const response = await fetch(`${WHATSAPP_API_URL}/${TEAM_PHONE_NUMBER_ID}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: formatPhoneNumber(to),
        type: 'template',
        template: {
          name: templateName,
          language: { code: language },
          components,
        },
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      console.error('WhatsApp API Error:', data);
      return { success: false, error: data.error?.message || 'Failed to send' };
    }
    return { success: true, messageId: data.messages?.[0]?.id };
  } catch (error: any) {
    console.error('WhatsApp Service Error:', error);
    return { success: false, error: error.message || 'Network error' };
  }
};

/**
 * 1. Send visit confirmation to CUSTOMER
 * Template: visit_new_customer
 * {{1}}=customer name, {{2}}=visit number, {{3}}=category, {{4}}=system type, {{5}}=visit date, {{6}}=assigned person name
 */
export const sendVisitCustomerNotification = async (params: {
  customerMobile: string;
  customerName: string;
  visitNumber: string;
  category: string;
  systemType: string;
  visitDate: string;
  assignedToName: string;
}): Promise<WhatsAppResponse> => {
  return sendWhatsAppTemplate(params.customerMobile, 'visit_new_customer', [{
    type: 'body',
    parameters: [
      { type: 'text', text: params.customerName },
      { type: 'text', text: params.visitNumber },
      { type: 'text', text: CATEGORY_HINDI[params.category] || params.category || '-' },
      { type: 'text', text: SYSTEM_TYPE_HINDI[params.systemType] || params.systemType || '-' },
      { type: 'text', text: params.visitDate || 'जल्द तय होगी' },
      { type: 'text', text: params.assignedToName || 'Mudrabase Team' },
    ],
  }]);
};

/**
 * 2. Send new visit assignment to TEAM MEMBER
 * Template: visit_new_assigned
 * {{1}}=assigned person name, {{2}}=visit number, {{3}}=customer name, {{4}}=customer mobile, {{5}}=address/city, {{6}}=category, {{7}}=system type, {{8}}=system size kW, {{9}}=visit date, {{10}}=priority
 */
export const sendVisitAssignedNotification = async (params: {
  assignedMobile: string;
  assignedName: string;
  visitNumber: string;
  customerName: string;
  customerMobile: string;
  city: string;
  category: string;
  systemType: string;
  systemSizeKw: string;
  visitDate: string;
  priority: string;
}): Promise<WhatsAppResponse> => {
  return sendWhatsAppTemplate(params.assignedMobile, 'visit_new_assigned', [{
    type: 'body',
    parameters: [
      { type: 'text', text: params.assignedName },
      { type: 'text', text: params.visitNumber },
      { type: 'text', text: params.customerName },
      { type: 'text', text: params.customerMobile },
      { type: 'text', text: params.city || '-' },
      { type: 'text', text: CATEGORY_HINDI[params.category] || params.category || '-' },
      { type: 'text', text: SYSTEM_TYPE_HINDI[params.systemType] || params.systemType || '-' },
      { type: 'text', text: params.systemSizeKw || '-' },
      { type: 'text', text: params.visitDate || 'जल्द तय होगी' },
      { type: 'text', text: params.priority || 'normal' },
    ],
  }]);
};

const STATUS_HINDI: Record<string, string> = {
  new: 'नई विज़िट',
  assigned: 'असाइन किया गया',
  contacted: 'संपर्क किया',
  visit_scheduled: 'विज़िट शेड्यूल',
  on_the_way: 'रास्ते में',
  in_progress: 'विज़िट जारी है',
  visited: 'विज़िट पूरी हुई',
  interested: 'रुचि है',
  not_interested: 'रुचि नहीं',
  follow_up: 'फॉलो अप',
  quotation_sent: 'कोटेशन भेजा',
  converted: 'कन्वर्ट हो गया',
  closed: 'बंद',
  cancelled: 'रद्द',
};

/**
 * 3. Send status update to CUSTOMER
 * Template: visit_status_customer
 * {{1}}=customer name, {{2}}=visit number, {{3}}=new status Hindi, {{4}}=updater name, {{5}}=note or "-"
 */
export const sendVisitStatusCustomerNotification = async (params: {
  customerMobile: string;
  customerName: string;
  visitNumber: string;
  newStatus: string;
  updatedByName: string;
  note: string;
}): Promise<WhatsAppResponse> => {
  return sendWhatsAppTemplate(params.customerMobile, 'visit_status_customer', [{
    type: 'body',
    parameters: [
      { type: 'text', text: params.customerName },
      { type: 'text', text: params.visitNumber },
      { type: 'text', text: STATUS_HINDI[params.newStatus] || params.newStatus },
      { type: 'text', text: params.updatedByName || 'Mudrabase Team' },
      { type: 'text', text: params.note || '-' },
    ],
  }]);
};

/**
 * 4. Send status update to VISIT CREATOR
 * Template: visit_status_creator
 * {{1}}=creator name, {{2}}=visit number, {{3}}=customer name, {{4}}=new status Hindi, {{5}}=updater name, {{6}}=note or "-"
 */
export const sendVisitStatusCreatorNotification = async (params: {
  creatorMobile: string;
  creatorName: string;
  visitNumber: string;
  customerName: string;
  newStatus: string;
  updatedByName: string;
  note: string;
}): Promise<WhatsAppResponse> => {
  return sendWhatsAppTemplate(params.creatorMobile, 'visit_status_creator', [{
    type: 'body',
    parameters: [
      { type: 'text', text: params.creatorName },
      { type: 'text', text: params.visitNumber },
      { type: 'text', text: params.customerName },
      { type: 'text', text: STATUS_HINDI[params.newStatus] || params.newStatus },
      { type: 'text', text: params.updatedByName || 'Mudrabase Team' },
      { type: 'text', text: params.note || '-' },
    ],
  }]);
};
