import { useState, useEffect } from "react";
import styled from "styled-components";
import type { WeddingConfig } from "./config";

const Section = styled.section`
  padding: 80px 20px;
  background: #f4f3ec;
  color: #2c362b;
  display: flex;
  flex-direction: column;
  align-items: center;
`;

const Title = styled.h2`
  font-family: 'Playfair Display', serif;
  font-size: 36px;
  font-weight: 500;
  color: #2c362b;
  margin-bottom: 10px;
  text-align: center;
`;

const Subtitle = styled.p`
  font-family: 'Montserrat', sans-serif;
  font-size: 14px;
  letter-spacing: 2px;
  color: #5f6f52;
  text-transform: uppercase;
  margin-bottom: 50px;
  text-align: center;
`;

const Container = styled.div`
  display: flex;
  gap: 30px;
  max-width: 950px;
  width: 100%;
  align-items: flex-start;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: center;
  }
`;

const FormCard = styled.div`
  flex: 1.2;
  background: #ffffff;
  border-radius: 24px;
  padding: 35px;
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.03);
  border: 1px solid rgba(185, 148, 112, 0.2);
  width: 100%;
  box-sizing: border-box;
`;

const SidePanel = styled.div`
  flex: 0.8;
  display: flex;
  flex-direction: column;
  gap: 25px;
  width: 100%;
`;

const GiftCard = styled.div`
  background: #ffffff;
  border-radius: 24px;
  padding: 30px;
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.03);
  border: 1px solid rgba(185, 148, 112, 0.2);
  width: 100%;
  box-sizing: border-box;
`;

const Label = styled.label`
  display: block;
  font-family: 'Montserrat', sans-serif;
  font-size: 13px;
  font-weight: 600;
  color: #5f6f52;
  margin-bottom: 8px;
`;

const Input = styled.input`
  width: 100%;
  padding: 12px 16px;
  border: 1px solid rgba(185, 148, 112, 0.3);
  border-radius: 12px;
  font-family: 'Montserrat', sans-serif;
  font-size: 14px;
  color: #2c362b;
  margin-bottom: 20px;
  box-sizing: border-box;
  background: #faf8f5;
  transition: border-color 0.3s;

  &:focus {
    outline: none;
    border-color: #b99470;
  }
`;

const Select = styled.select`
  width: 100%;
  padding: 12px 16px;
  border: 1px solid rgba(185, 148, 112, 0.3);
  border-radius: 12px;
  font-family: 'Montserrat', sans-serif;
  font-size: 14px;
  color: #2c362b;
  margin-bottom: 20px;
  box-sizing: border-box;
  background: #faf8f5;
  cursor: pointer;

  &:focus {
    outline: none;
    border-color: #b99470;
  }
`;

const Textarea = styled.textarea`
  width: 100%;
  padding: 12px 16px;
  border: 1px solid rgba(185, 148, 112, 0.3);
  border-radius: 12px;
  font-family: 'Montserrat', sans-serif;
  font-size: 14px;
  color: #2c362b;
  margin-bottom: 20px;
  box-sizing: border-box;
  background: #faf8f5;
  resize: vertical;
  min-height: 100px;
  transition: border-color 0.3s;

  &:focus {
    outline: none;
    border-color: #b99470;
  }
`;

const SubmitButton = styled.button`
  width: 100%;
  background: #5f6f52;
  color: #fff;
  border: none;
  padding: 14px;
  border-radius: 12px;
  font-family: 'Montserrat', sans-serif;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.3s;
  box-shadow: 0 4px 10px rgba(95, 111, 82, 0.2);

  &:hover {
    background: #2c362b;
  }
`;

const WishesList = styled.div`
  margin-top: 30px;
  max-height: 350px;
  overflow-y: auto;
  padding-right: 5px;

  /* Custom Scrollbar */
  &::-webkit-scrollbar {
    width: 6px;
  }
  &::-webkit-scrollbar-track {
    background: #faf8f5;
    border-radius: 10px;
  }
  &::-webkit-scrollbar-thumb {
    background: rgba(185, 148, 112, 0.4);
    border-radius: 10px;
  }
`;

const WishItem = styled.div`
  background: #faf8f5;
  border-left: 3px solid #b99470;
  padding: 15px;
  border-radius: 0 12px 12px 0;
  margin-bottom: 15px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.01);
`;

const WishHeader = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: 6px;
`;

const WishName = styled.span`
  font-family: 'Montserrat', sans-serif;
  font-size: 13px;
  font-weight: 700;
  color: #2c362b;
`;

const WishBadge = styled.span<{ $attending: boolean }>`
  font-family: 'Montserrat', sans-serif;
  font-size: 10px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 12px;
  background: ${props => props.$attending ? "rgba(95, 111, 82, 0.15)" : "rgba(220, 53, 69, 0.1)"};
  color: ${props => props.$attending ? "#5f6f52" : "#dc3545"};
`;

const WishText = styled.p`
  font-family: 'Montserrat', sans-serif;
  font-size: 13px;
  line-height: 1.5;
  color: #6b6375;
`;

const WishTime = styled.span`
  font-family: 'Montserrat', sans-serif;
  font-size: 10px;
  color: #a9b388;
  display: block;
  margin-top: 6px;
  text-align: right;
`;

const GiftTitle = styled.h3`
  font-family: 'Playfair Display', serif;
  font-size: 20px;
  color: #2c362b;
  margin-bottom: 10px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const GiftText = styled.p`
  font-family: 'Montserrat', sans-serif;
  font-size: 13px;
  line-height: 1.6;
  color: #5f6f52;
  margin-bottom: 20px;
`;

const BankCard = styled.div`
  background: #faf8f5;
  border: 1px solid rgba(185, 148, 112, 0.2);
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 15px;
  position: relative;
`;

const BankName = styled.span`
  font-family: 'Montserrat', sans-serif;
  font-size: 14px;
  font-weight: 700;
  color: #b99470;
  display: block;
  margin-bottom: 8px;
`;

const AccountNumber = styled.div`
  font-family: 'Courier New', Courier, monospace;
  font-size: 18px;
  font-weight: 700;
  color: #2c362b;
  letter-spacing: 1px;
  margin-bottom: 4px;
`;

const AccountHolder = styled.span`
  font-family: 'Montserrat', sans-serif;
  font-size: 12px;
  color: #6b6375;
  display: block;
`;

const CopyButton = styled.button`
  position: absolute;
  top: 15px;
  right: 15px;
  background: transparent;
  border: none;
  cursor: pointer;
  color: #b99470;
  padding: 6px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.3s;

  &:hover {
    background: rgba(185, 148, 112, 0.1);
  }
`;

const Tooltip = styled.span`
  position: absolute;
  top: -25px;
  right: 10px;
  background: #2c362b;
  color: #fff;
  font-family: 'Montserrat', sans-serif;
  font-size: 10px;
  padding: 3px 8px;
  border-radius: 4px;
  animation: fadeIn 0.3s;
`;

interface Wish {
  id: number;
  name: string;
  attending: boolean;
  guests: number;
  message: string;
  time: string;
}

const defaultWishes: Wish[] = [
  {
    id: 1,
    name: "Ahmad & Keluarga",
    attending: true,
    guests: 2,
    message: "Selamat ya Romeo & Juliet! Semoga menjadi keluarga yang sakinah, mawaddah, warahmah. Maaf belum bisa hadir langsung, tapi doa terbaik menyertai kalian berdua.",
    time: "2 jam yang lalu"
  },
  {
    id: 2,
    name: "Siti Rahma",
    attending: true,
    guests: 1,
    message: "Happy Wedding Juliet sayang! Cantik banget tadi pas akad. Semoga langgeng terus sampai kakek nenek dan cepat diberikan momongan ya. Amin!",
    time: "4 jam yang lalu"
  },
  {
    id: 3,
    name: "Budi Prasetyo",
    attending: false,
    guests: 0,
    message: "Selamat menempuh hidup baru kawan! Semoga sukses acaranya dan dilancarkan jalannya menuju ibadah terpanjang ini.",
    time: "1 hari yang lalu"
  }
];

interface BukuTamuProps {
  config: WeddingConfig;
}

function formatTimeAgo(isoString: string): string {
  try {
    const date = new Date(isoString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (seconds < 5) return "Baru saja";
    if (seconds < 60) return `${seconds} detik yang lalu`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} menit yang lalu`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} jam yang lalu`;
    const days = Math.floor(hours / 24);
    if (days === 1) return "Kemarin";
    if (days < 7) return `${days} hari yang lalu`;
    
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch (e) {
    return "Baru saja";
  }
}

export default function BukuTamu({ config }: BukuTamuProps) {
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [formData, setFormData] = useState({
    name: "",
    attending: "true",
    guests: "1",
    message: ""
  });
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchWishes = async () => {
    if (!config.supabaseUrl || !config.supabaseAnonKey) {
      const stored = localStorage.getItem("wedding_wishes");
      if (stored) {
        setWishes(JSON.parse(stored));
      } else {
        setWishes(defaultWishes);
        localStorage.setItem("wedding_wishes", JSON.stringify(defaultWishes));
      }
      return;
    }

    try {
      const response = await fetch(`${config.supabaseUrl}/rest/v1/wishes?select=*&order=id.desc`, {
        headers: {
          "apikey": config.supabaseAnonKey,
          "Authorization": `Bearer ${config.supabaseAnonKey}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        const mapped = data.map((item: any) => ({
          id: item.id,
          name: item.name,
          attending: item.attending,
          guests: item.guests,
          message: item.message,
          time: formatTimeAgo(item.created_at)
        }));
        setWishes(mapped);
      } else {
        console.error("Failed to fetch wishes from Supabase", response.status);
      }
    } catch (e) {
      console.error("Error fetching wishes", e);
    }
  };

  useEffect(() => {
    fetchWishes();
  }, [config.supabaseUrl, config.supabaseAnonKey]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const saveLocalWish = (name: string, attending: boolean, guests: number, message: string) => {
    const newWish: Wish = {
      id: Date.now(),
      name,
      attending,
      guests,
      message,
      time: "Baru saja"
    };
    const updated = [newWish, ...wishes];
    setWishes(updated);
    localStorage.setItem("wedding_wishes", JSON.stringify(updated));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.message.trim()) return;

    const name = formData.name.trim();
    const attending = formData.attending === "true";
    const guests = parseInt(formData.guests);
    const message = formData.message.trim();

    if (config.supabaseUrl && config.supabaseAnonKey) {
      try {
        const response = await fetch(`${config.supabaseUrl}/rest/v1/wishes`, {
          method: "POST",
          headers: {
            "apikey": config.supabaseAnonKey,
            "Authorization": `Bearer ${config.supabaseAnonKey}`,
            "Content-Type": "application/json",
            "Prefer": "return=representation"
          },
          body: JSON.stringify({
            name,
            attending,
            guests,
            message
          })
        });

        if (response.ok) {
          fetchWishes();
        } else {
          console.error("Failed to post wish to Supabase", response.status);
          saveLocalWish(name, attending, guests, message);
        }
      } catch (err) {
        console.error("Error saving wish", err);
        saveLocalWish(name, attending, guests, message);
      }
    } else {
      saveLocalWish(name, attending, guests, message);
    }

    setFormData({
      name: "",
      attending: "true",
      guests: "1",
      message: ""
    });
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => {
      setCopiedId(null);
    }, 2000);
  };

  return (
    <Section id="rsvp">
      <Title>Buku Tamu & RSVP</Title>
      <Subtitle>Beri Doa Restu & Konfirmasi Kehadiran</Subtitle>

      <Container>
        <FormCard>
          <form onSubmit={handleSubmit}>
            <Label htmlFor="name">Nama Lengkap</Label>
            <Input
              type="text"
              id="name"
              name="name"
              placeholder="Masukkan nama Anda"
              value={formData.name}
              onChange={handleInputChange}
              required
            />

            <div style={{ display: "flex", gap: "15px" }}>
              <div style={{ flex: 1 }}>
                <Label htmlFor="attending">Konfirmasi Kehadiran</Label>
                <Select
                  id="attending"
                  name="attending"
                  value={formData.attending}
                  onChange={handleInputChange}
                >
                  <option value="true">Hadir</option>
                  <option value="false">Tidak Hadir</option>
                </Select>
              </div>

              <div style={{ flex: 1 }}>
                <Label htmlFor="guests">Jumlah Tamu</Label>
                <Select
                  id="guests"
                  name="guests"
                  value={formData.guests}
                  onChange={handleInputChange}
                >
                  <option value="1">1 Orang</option>
                  <option value="2">2 Orang</option>
                  <option value="3">3 Orang</option>
                </Select>
              </div>
            </div>

            <Label htmlFor="message">Ucapan & Doa</Label>
            <Textarea
              id="message"
              name="message"
              placeholder="Tuliskan ucapan selamat dan doa restu Anda..."
              value={formData.message}
              onChange={handleInputChange}
              required
            />

            <SubmitButton type="submit">Kirim Ucapan & Konfirmasi</SubmitButton>
          </form>

          <WishesList>
            {wishes.map(wish => (
              <WishItem key={wish.id}>
                <WishHeader>
                  <WishName>{wish.name}</WishName>
                  <WishBadge $attending={wish.attending}>
                    {wish.attending ? "Hadir" : "Tidak Hadir"}
                  </WishBadge>
                </WishHeader>
                <WishText>{wish.message}</WishText>
                <WishTime>{wish.time}</WishTime>
              </WishItem>
            ))}
          </WishesList>
        </FormCard>

        <SidePanel>
          <GiftCard>
            <GiftTitle>
              <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M20 12V8H4v4M2 4h20v4H2zM4 12h16v8H4zM12 4v16"/>
              </svg>
              Kado Digital
            </GiftTitle>
            <GiftText>
              Doa restu Anda merupakan karunia terindah bagi kami. Namun jika Anda ingin memberikan tanda kasih secara cashless, Anda dapat mentransfer ke rekening berikut:
            </GiftText>

            {config.bankBca.accountNumber && (
              <BankCard>
                <BankName>{config.bankBca.bankName}</BankName>
                <AccountNumber>{config.bankBca.accountNumber}</AccountNumber>
                <AccountHolder>{config.bankBca.accountHolder}</AccountHolder>
                <CopyButton onClick={() => copyToClipboard(config.bankBca.accountNumber, "bca")}>
                  {copiedId === "bca" && <Tooltip>Tersalin!</Tooltip>}
                  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                  </svg>
                </CopyButton>
              </BankCard>
            )}

            {config.bankMandiri.accountNumber && (
              <BankCard>
                <BankName>{config.bankMandiri.bankName}</BankName>
                <AccountNumber>{config.bankMandiri.accountNumber}</AccountNumber>
                <AccountHolder>{config.bankMandiri.accountHolder}</AccountHolder>
                <CopyButton onClick={() => copyToClipboard(config.bankMandiri.accountNumber, "mandiri")}>
                  {copiedId === "mandiri" && <Tooltip>Tersalin!</Tooltip>}
                  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                  </svg>
                </CopyButton>
              </BankCard>
            )}
          </GiftCard>
        </SidePanel>
      </Container>
    </Section>
  );
}
