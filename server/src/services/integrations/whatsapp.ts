export interface Messenger {
  sendAlert(
    seller: { name: string; phone: string; whatsapp?: string | null },
    request: { id: string; buyerFactory: string; qty: number; partText: string },
  ): Promise<{ deepLink: string }>;
}

// TODO: replace with WhatsApp Business Cloud API
export class MockWhatsAppMessenger implements Messenger {
  async sendAlert(
    seller: { name: string; phone: string; whatsapp?: string | null },
    request: { id: string; buyerFactory: string; qty: number; partText: string },
  ): Promise<{ deepLink: string }> {
    const phone = (seller.whatsapp || seller.phone).replace(/\D/g, '');
    const normalizedPhone = phone.startsWith('91') ? phone : `91${phone}`;
    const text = `URGENT: Line down at ${request.buyerFactory}. Need ${request.qty}x ${request.partText}. Do you have stock? Reply YES/NO. Details: http://localhost:5173/seller?req=${request.id}`;
    const deepLink = `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(text)}`;
    return { deepLink };
  }
}

export const whatsappMessenger = new MockWhatsAppMessenger();
