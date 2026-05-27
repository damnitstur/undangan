import type { BillingInvoiceEmailProps } from './BillingInvoiceEmail'

export const billingFixture: BillingInvoiceEmailProps = {
  guestName: 'Tur',
  villaName: 'Vila test',
  bookingCode: 'VLR-2026-001',

  checkinDate: '2026-05-20',
  checkoutDate: '2026-05-23',

  billing: {
    id: 1,
    label: 'DP Pertama',
    billingType: 'down_payment',
    amount: 2500000,
    dueDate: '2026-05-18',
    paymentMethodMode: 'both',
    paymentUrl: 'https://example.com/pay/VLR-2026-001',
  },

  bankAccount: {
    bank_name: 'BCA',
    account_name: 'PT Vilarian Indonesia',
    account_number: '1234567890',
  },

  adminWhatsapp: 'https://wa.me/6285155157012',
  adminPhone: '+62 851-5515-7012',
}
