import { describe, it, expect } from 'vitest';
import { SETTINGS_DEFAULTS, resolveSettings, validateSettings, formatStoreAmount, canManageSettings, PUBLIC_SETTING_KEYS, storeThemeVariables } from '@/lib/store-settings';
describe('white label store settings', () => {
  it('preserves the store identity',()=>expect(SETTINGS_DEFAULTS.store_name_ar).toBe('محلات صلاح السقاري'));
  it('preserves the invoice prefix',()=>expect(SETTINGS_DEFAULTS.invoice_prefix).toBe('S_ALS-'));
  it('preserves the rate',()=>expect(SETTINGS_DEFAULTS.exchange_rate).toBe('535'));
  it('defaults the primary color to navy',()=>expect(SETTINGS_DEFAULTS.primary_color).toBe('#002F69'));
  it('defaults the secondary color to white',()=>expect(SETTINGS_DEFAULTS.secondary_color).toBe('#FFFFFF'));
  it('defaults the accent color to orange',()=>expect(SETTINGS_DEFAULTS.accent_color).toBe('#FD7907'));
  it('maps every saved brand setting to its CSS variable',()=>expect(storeThemeVariables({...SETTINGS_DEFAULTS,primary_color:'#112233',secondary_color:'#445566',accent_color:'#778899',font_family:'Tahoma'})).toEqual({
    '--brand-primary':'#112233','--brand-secondary':'#445566','--brand-accent':'#778899',
    '--primary':'#112233','--secondary':'#445566','--accent':'#778899','--brand-font':'Tahoma',
  }));
  it('settlement defaults to YER',()=>expect(SETTINGS_DEFAULTS.primary_currency).toBe('YER'));
  it('defaults reservation to thirty minutes',()=>expect(SETTINGS_DEFAULTS.reservation_minutes).toBe('30'));
  it('accepts platform owners',()=>expect(canManageSettings('platform_owner')).toBe(true));
  it('accepts store owners',()=>expect(canManageSettings('store_owner')).toBe(true));
  it('rejects order managers',()=>expect(canManageSettings('store_manager')).toBe(false));
  it('rejects customers',()=>expect(canManageSettings('customer')).toBe(false));
  it('keeps merchant contact private',()=>expect(PUBLIC_SETTING_KEYS).not.toContain('merchant_alert_phones'));
  it('preserves legacy payment settings',()=>expect(resolveSettings([{key:'bank_account_number',value:'3040506070'}]).kuraimi_yer_account).toBe('3040506070'));
  it('rejects zero exchange rates',()=>expect(()=>validateSettings([{key:'exchange_rate',value:'0'}])).toThrow());
  it('uses safe defaults for invalid settings',()=>expect(resolveSettings([{key:'exchange_rate',value:'bad'}]).exchange_rate).toBe('535'));
  it('rounds the Saudi equivalent upward',()=>expect(formatStoreAmount(22500,{...SETTINGS_DEFAULTS,show_yer:'false'})).toContain((43).toLocaleString('ar-YE')));
});