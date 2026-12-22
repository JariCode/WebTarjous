import type { Customer, OfferInfo, Provider } from '../types';
import { addDaysIso, formatDateFi } from '../lib/dates';
import { parseValidDays } from '../lib/numbers';
import { dateError, emailError, requiredError, validDaysError } from '../lib/validation';
import { Card } from './Card';
import { TextField } from './Field';
import { LogoPicker } from './LogoPicker';

// keyof Provider = 'name' | 'businessId' | 'email' | 'phone'.
// Näin onChange hyväksyy vain olemassa olevat kentät.
interface ProviderFormProps {
  value: Provider;
  onChange: (field: keyof Provider, value: string) => void;
  showAllErrors: boolean;
  logo: string;
  onLogoChange: (logo: string) => boolean;
}

export function ProviderForm({ value, onChange, showAllErrors, logo, onLogoChange }: ProviderFormProps) {
  return (
    <Card title="Tarjoaja">
      <div className="grid-2">
        <TextField
          label="Nimi"
          required
          value={value.name}
          onChange={(text) => onChange('name', text)}
          autoComplete="organization"
          placeholder="Esimerkki Oy"
          error={showAllErrors ? requiredError(value.name, 'Anna tarjoajan nimi.') : undefined}
        />
        <TextField
          label="Y-tunnus"
          value={value.businessId}
          onChange={(text) => onChange('businessId', text)}
          placeholder="1234567-8"
        />
        <TextField
          label="Sähköposti"
          type="email"
          inputMode="email"
          value={value.email}
          onChange={(text) => onChange('email', text)}
          placeholder="testi@example.com"
          error={emailError(value.email)}
        />
        <TextField
          label="Puhelin"
          type="tel"
          inputMode="tel"
          value={value.phone}
          onChange={(text) => onChange('phone', text)}
          placeholder="+358 40 000 0000"
        />
      </div>
      <LogoPicker logo={logo} providerName={value.name} onChange={onLogoChange} />
    </Card>
  );
}

interface CustomerFormProps {
  value: Customer;
  onChange: (field: keyof Customer, value: string) => void;
  showAllErrors: boolean;
}

export function CustomerForm({ value, onChange, showAllErrors }: CustomerFormProps) {
  return (
    <Card title="Asiakas">
      <div className="grid-2">
        <TextField
          label="Nimi"
          required
          value={value.name}
          onChange={(text) => onChange('name', text)}
          placeholder="Matti Meikäläinen"
          error={showAllErrors ? requiredError(value.name, 'Anna asiakkaan nimi.') : undefined}
        />
        <TextField
          label="Yritys"
          value={value.company}
          onChange={(text) => onChange('company', text)}
          placeholder="Asiakas Oy"
        />
        <TextField
          label="Sähköposti"
          type="email"
          inputMode="email"
          value={value.email}
          onChange={(text) => onChange('email', text)}
          placeholder="asiakas@example.com"
          error={emailError(value.email)}
          className="span-2"
        />
      </div>
    </Card>
  );
}

interface OfferFormProps {
  value: OfferInfo;
  onChange: (field: keyof OfferInfo, value: string) => void;
}

export function OfferForm({ value, onChange }: OfferFormProps) {
  const days = parseValidDays(value.validDays);
  const endDate = days.ok ? addDaysIso(value.date, days.value) : null;

  return (
    <Card title="Tarjous">
      <div className="grid-2">
        <TextField
          label="Tarjouksen numero"
          value={value.number}
          onChange={(text) => onChange('number', text)}
          placeholder="2027-001"
        />
        <TextField
          label="Päiväys"
          type="date"
          value={value.date}
          onChange={(text) => onChange('date', text)}
          error={dateError(value.date)}
        />
        <TextField
          label="Voimassa päivinä"
          inputMode="numeric"
          numeric
          value={value.validDays}
          onChange={(text) => onChange('validDays', text)}
          error={validDaysError(value.validDays)}
          after={endDate ? `${formatDateFi(endDate)} asti` : ''}
          className="span-2 field-days"
        />
      </div>
    </Card>
  );
}
