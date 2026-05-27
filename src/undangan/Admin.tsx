import { useState, useEffect } from "react";
import styled from "styled-components";
import { getInvitationConfig, saveInvitationConfig, resetInvitationConfig, type WeddingConfig } from "./config";

const AdminContainer = styled.main`
  min-height: 100vh;
  background: linear-gradient(135deg, #2c362b, #5f6f52);
  color: #faf8f5;
  font-family: 'Montserrat', sans-serif;
  padding: 40px 20px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
`;

const FormWrapper = styled.div`
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 28px;
  width: 100%;
  max-width: 900px;
  padding: 40px;
  box-sizing: border-box;
  box-shadow: 0 30px 60px rgba(0,0,0,0.3);
`;

const Header = styled.div`
  text-align: center;
  margin-bottom: 40px;

  h1 {
    font-family: 'Playfair Display', serif;
    font-size: 36px;
    font-weight: 500;
    margin: 0 0 10px;
    color: #ffffff;
  }

  p {
    font-size: 14px;
    color: #c5a880;
    letter-spacing: 1px;
    text-transform: uppercase;
  }
`;

const SectionTitle = styled.h2`
  font-family: 'Playfair Display', serif;
  font-size: 22px;
  color: #c5a880;
  border-bottom: 1px solid rgba(185, 148, 112, 0.3);
  padding-bottom: 10px;
  margin: 35px 0 20px;
  font-weight: 500;

  &:first-of-type {
    margin-top: 0;
  }
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  margin-bottom: 20px;
`;

const Label = styled.label`
  font-size: 13px;
  font-weight: 600;
  color: #e5e4e7;
  margin-bottom: 8px;
`;

const Input = styled.input`
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 12px;
  padding: 14px 18px;
  color: #fff;
  font-family: 'Montserrat', sans-serif;
  font-size: 14px;
  transition: all 0.3s;

  &:focus {
    outline: none;
    background: rgba(255, 255, 255, 0.1);
    border-color: #c5a880;
  }
`;

const Textarea = styled.textarea`
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 12px;
  padding: 14px 18px;
  color: #fff;
  font-family: 'Montserrat', sans-serif;
  font-size: 14px;
  resize: vertical;
  min-height: 80px;
  transition: all 0.3s;

  &:focus {
    outline: none;
    background: rgba(255, 255, 255, 0.1);
    border-color: #c5a880;
  }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const ActionRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 40px;
  gap: 15px;

  @media (max-width: 768px) {
    flex-direction: column;
  }
`;

const MainButtons = styled.div`
  display: flex;
  gap: 15px;

  @media (max-width: 768px) {
    width: 100%;
    flex-direction: column;
  }
`;

const Button = styled.button<{ $variant?: "primary" | "secondary" | "danger" | "success" }>`
  padding: 14px 28px;
  border-radius: 14px;
  font-family: 'Montserrat', sans-serif;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  border: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;

  ${props => {
    switch (props.$variant) {
      case "primary":
        return `
          background: #b99470;
          color: white;
          box-shadow: 0 4px 15px rgba(185, 148, 112, 0.4);
          &:hover { background: #c5a880; transform: translateY(-2px); }
        `;
      case "danger":
        return `
          background: #dc3545;
          color: white;
          &:hover { background: #bd2130; transform: translateY(-2px); }
        `;
      case "success":
        return `
          background: #28a745;
          color: white;
          &:hover { background: #218838; transform: translateY(-2px); }
        `;
      default:
        return `
          background: rgba(255, 255, 255, 0.1);
          color: white;
          border: 1px solid rgba(255, 255, 255, 0.2);
          &:hover { background: rgba(255, 255, 255, 0.2); transform: translateY(-2px); }
        `;
    }
  }}
`;

const Notification = styled.div`
  position: fixed;
  top: 20px;
  background: #28a745;
  color: white;
  padding: 15px 30px;
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(40, 167, 69, 0.3);
  font-weight: 600;
  z-index: 2000;
  animation: slideDown 0.3s ease-out;
`;

export default function Admin() {
  const [config, setConfig] = useState<WeddingConfig | null>(null);
  const [showNotification, setShowNotification] = useState(false);
  const [notifText, setNotifText] = useState("");

  useEffect(() => {
    setConfig(getInvitationConfig());
  }, []);

  if (!config) return <AdminContainer>Memuat Konfigurasi...</AdminContainer>;

  const handleInputChange = (path: string, val: string) => {
    setConfig(prev => {
      if (!prev) return null;
      const keys = path.split(".");
      const newConfig = { ...prev };
      
      let temp: any = newConfig;
      for (let i = 0; i < keys.length - 1; i++) {
        temp = temp[keys[i]];
      }
      temp[keys[keys.length - 1]] = val;
      
      return newConfig;
    });
  };

  const handleSave = () => {
    if (!config) return;
    saveInvitationConfig(config);
    triggerNotification("Konfigurasi Berhasil Disimpan!");
  };

  const handleReset = () => {
    if (window.confirm("Apakah Anda yakin ingin menyetel ulang semua data ke default?")) {
      resetInvitationConfig();
      setConfig(getInvitationConfig());
      triggerNotification("Kembali Ke Konfigurasi Awal!");
    }
  };

  const triggerNotification = (text: string) => {
    setNotifText(text);
    setShowNotification(true);
    setTimeout(() => {
      setShowNotification(false);
    }, 3000);
  };

  const handleCopyJSON = () => {
    navigator.clipboard.writeText(JSON.stringify(config, null, 2));
    triggerNotification("JSON Konfigurasi Tersalin ke Clipboard!");
  };

  const handleGoBack = () => {
    window.location.href = window.location.origin + window.location.pathname;
  };

  return (
    <AdminContainer>
      {showNotification && <Notification>{notifText}</Notification>}
      <FormWrapper>
        <Header>
          <h1>Pengaturan Undangan</h1>
          <p>Ubah Konten Undangan Digital Secara Instan</p>
        </Header>

        {/* Section 1: Utama */}
        <SectionTitle>1. Teks & Tanggal Utama</SectionTitle>
        <Grid>
          <FormGroup>
            <Label htmlFor="coupleTitle">Nama Pasangan (Judul/Tab Browser)</Label>
            <Input
              id="coupleTitle"
              type="text"
              value={config.coupleTitle}
              onChange={e => handleInputChange("coupleTitle", e.target.value)}
            />
          </FormGroup>
          <FormGroup>
            <Label htmlFor="bannerTitle">Judul Banner (Atas)</Label>
            <Input
              id="bannerTitle"
              type="text"
              value={config.bannerTitle}
              onChange={e => handleInputChange("bannerTitle", e.target.value)}
            />
          </FormGroup>
        </Grid>
        <Grid>
          <FormGroup>
            <Label htmlFor="weddingDateISO">Waktu Hitung Mundur (ISO Format)</Label>
            <Input
              id="weddingDateISO"
              type="text"
              value={config.weddingDateISO}
              onChange={e => handleInputChange("weddingDateISO", e.target.value)}
              placeholder="Contoh: 2026-12-12T09:00:00+07:00"
            />
          </FormGroup>
          <FormGroup>
            <Label htmlFor="weddingDateFormatted">Teks Tanggal Banner/Cover</Label>
            <Input
              id="weddingDateFormatted"
              type="text"
              value={config.weddingDateFormatted}
              onChange={e => handleInputChange("weddingDateFormatted", e.target.value)}
            />
          </FormGroup>
        </Grid>
        <Grid>
          <FormGroup style={{ gridColumn: "span 2" }}>
            <Label htmlFor="quoteText">Kutipan / Ayat Pernikahan</Label>
            <Textarea
              id="quoteText"
              value={config.quoteText}
              onChange={e => handleInputChange("quoteText", e.target.value)}
            />
          </FormGroup>
        </Grid>
        <FormGroup>
          <Label htmlFor="quoteAuthor">Sumber Kutipan (cth. Ar-Rum: 21)</Label>
          <Input
            id="quoteAuthor"
            type="text"
            value={config.quoteAuthor}
            onChange={e => handleInputChange("quoteAuthor", e.target.value)}
          />
        </FormGroup>

        {/* Section 2: Mempelai Pria */}
        <SectionTitle>2. Mempelai Pria</SectionTitle>
        <Grid>
          <FormGroup>
            <Label htmlFor="groomName">Nama Lengkap</Label>
            <Input
              id="groomName"
              type="text"
              value={config.groom.name}
              onChange={e => handleInputChange("groom.name", e.target.value)}
            />
          </FormGroup>
          <FormGroup>
            <Label htmlFor="groomInstagram">Username Instagram</Label>
            <Input
              id="groomInstagram"
              type="text"
              value={config.groom.instagram}
              onChange={e => handleInputChange("groom.instagram", e.target.value)}
            />
          </FormGroup>
        </Grid>
        <FormGroup>
          <Label htmlFor="groomParents">Keterangan Orang Tua</Label>
          <Textarea
            id="groomParents"
            value={config.groom.parents}
            onChange={e => handleInputChange("groom.parents", e.target.value)}
          />
        </FormGroup>

        {/* Section 3: Mempelai Wanita */}
        <SectionTitle>3. Mempelai Wanita</SectionTitle>
        <Grid>
          <FormGroup>
            <Label htmlFor="brideName">Nama Lengkap</Label>
            <Input
              id="brideName"
              type="text"
              value={config.bride.name}
              onChange={e => handleInputChange("bride.name", e.target.value)}
            />
          </FormGroup>
          <FormGroup>
            <Label htmlFor="brideInstagram">Username Instagram</Label>
            <Input
              id="brideInstagram"
              type="text"
              value={config.bride.instagram}
              onChange={e => handleInputChange("bride.instagram", e.target.value)}
            />
          </FormGroup>
        </Grid>
        <FormGroup>
          <Label htmlFor="brideParents">Keterangan Orang Tua</Label>
          <Textarea
            id="brideParents"
            value={config.bride.parents}
            onChange={e => handleInputChange("bride.parents", e.target.value)}
          />
        </FormGroup>

        {/* Section 4: Akad Nikah */}
        <SectionTitle>4. Detail Akad Nikah</SectionTitle>
        <Grid>
          <FormGroup>
            <Label htmlFor="akadDate">Hari & Tanggal</Label>
            <Input
              id="akadDate"
              type="text"
              value={config.akad.date}
              onChange={e => handleInputChange("akad.date", e.target.value)}
            />
          </FormGroup>
          <FormGroup>
            <Label htmlFor="akadTime">Jam/Waktu</Label>
            <Input
              id="akadTime"
              type="text"
              value={config.akad.time}
              onChange={e => handleInputChange("akad.time", e.target.value)}
            />
          </FormGroup>
        </Grid>
        <FormGroup>
          <Label htmlFor="akadLocationName">Nama Tempat / Masjid</Label>
          <Input
            id="akadLocationName"
            type="text"
            value={config.akad.locationName}
            onChange={e => handleInputChange("akad.locationName", e.target.value)}
          />
        </FormGroup>
        <FormGroup>
          <Label htmlFor="akadAddress">Alamat Lengkap</Label>
          <Textarea
            id="akadAddress"
            value={config.akad.address}
            onChange={e => handleInputChange("akad.address", e.target.value)}
          />
        </FormGroup>
        <FormGroup>
          <Label htmlFor="akadMapsUrl">Tautan Google Maps</Label>
          <Input
            id="akadMapsUrl"
            type="text"
            value={config.akad.mapsUrl}
            onChange={e => handleInputChange("akad.mapsUrl", e.target.value)}
          />
        </FormGroup>

        {/* Section 5: Resepsi */}
        <SectionTitle>5. Detail Resepsi Pernikahan</SectionTitle>
        <Grid>
          <FormGroup>
            <Label htmlFor="resepsiDate">Hari & Tanggal</Label>
            <Input
              id="resepsiDate"
              type="text"
              value={config.resepsi.date}
              onChange={e => handleInputChange("resepsi.date", e.target.value)}
            />
          </FormGroup>
          <FormGroup>
            <Label htmlFor="resepsiTime">Jam/Waktu</Label>
            <Input
              id="resepsiTime"
              type="text"
              value={config.resepsi.time}
              onChange={e => handleInputChange("resepsi.time", e.target.value)}
            />
          </FormGroup>
        </Grid>
        <FormGroup>
          <Label htmlFor="resepsiLocationName">Nama Tempat / Gedung</Label>
          <Input
            id="resepsiLocationName"
            type="text"
            value={config.resepsi.locationName}
            onChange={e => handleInputChange("resepsi.locationName", e.target.value)}
          />
        </FormGroup>
        <FormGroup>
          <Label htmlFor="resepsiAddress">Alamat Lengkap</Label>
          <Textarea
            id="resepsiAddress"
            value={config.resepsi.address}
            onChange={e => handleInputChange("resepsi.address", e.target.value)}
          />
        </FormGroup>
        <FormGroup>
          <Label htmlFor="resepsiMapsUrl">Tautan Google Maps</Label>
          <Input
            id="resepsiMapsUrl"
            type="text"
            value={config.resepsi.mapsUrl}
            onChange={e => handleInputChange("resepsi.mapsUrl", e.target.value)}
          />
        </FormGroup>

        {/* Section 6: Kado Digital */}
        <SectionTitle>6. Rekening Kado Digital</SectionTitle>
        <Grid>
          <div style={{ borderRight: "1px solid rgba(255,255,255,0.1)", paddingRight: "15px" }}>
            <Label style={{ color: "#c5a880" }}>Rekening Pria (BCA)</Label>
            <FormGroup>
              <Label htmlFor="bankBcaNumber">Nomor Rekening</Label>
              <Input
                id="bankBcaNumber"
                type="text"
                value={config.bankBca.accountNumber}
                onChange={e => handleInputChange("bankBca.accountNumber", e.target.value)}
              />
            </FormGroup>
            <FormGroup>
              <Label htmlFor="bankBcaHolder">Nama Pemilik</Label>
              <Input
                id="bankBcaHolder"
                type="text"
                value={config.bankBca.accountHolder}
                onChange={e => handleInputChange("bankBca.accountHolder", e.target.value)}
              />
            </FormGroup>
          </div>
          <div>
            <Label style={{ color: "#c5a880" }}>Rekening Wanita (MANDIRI)</Label>
            <FormGroup>
              <Label htmlFor="bankMandiriNumber">Nomor Rekening</Label>
              <Input
                id="bankMandiriNumber"
                type="text"
                value={config.bankMandiri.accountNumber}
                onChange={e => handleInputChange("bankMandiri.accountNumber", e.target.value)}
              />
            </FormGroup>
            <FormGroup>
              <Label htmlFor="bankMandiriHolder">Nama Pemilik</Label>
              <Input
                id="bankMandiriHolder"
                type="text"
                value={config.bankMandiri.accountHolder}
                onChange={e => handleInputChange("bankMandiri.accountHolder", e.target.value)}
              />
            </FormGroup>
          </div>
        </Grid>

        {/* Section 7: Supabase */}
        <SectionTitle>7. Database Supabase (Opsional)</SectionTitle>
        <Grid>
          <FormGroup>
            <Label htmlFor="supabaseUrl">Supabase Project URL</Label>
            <Input
              id="supabaseUrl"
              type="text"
              placeholder="Contoh: https://xxxx.supabase.co"
              value={config.supabaseUrl}
              onChange={e => handleInputChange("supabaseUrl", e.target.value)}
            />
          </FormGroup>
          <FormGroup>
            <Label htmlFor="supabaseAnonKey">Supabase Anon API Key</Label>
            <Input
              id="supabaseAnonKey"
              type="password"
              placeholder="Masukkan anon key Supabase"
              value={config.supabaseAnonKey}
              onChange={e => handleInputChange("supabaseAnonKey", e.target.value)}
            />
          </FormGroup>
        </Grid>

        <ActionRow>
          <Button onClick={handleReset} $variant="danger">Reset ke Default</Button>
          <MainButtons>
            <Button onClick={handleCopyJSON}>Salin JSON</Button>
            <Button onClick={handleGoBack}>Kembali Ke Undangan</Button>
            <Button onClick={handleSave} $variant="success">Simpan Perubahan</Button>
          </MainButtons>
        </ActionRow>
      </FormWrapper>
    </AdminContainer>
  );
}
