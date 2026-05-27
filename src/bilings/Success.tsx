import styled from "styled-components";

const content = {
    warung: "Toko SRC Tur",
    kota: "Bogor",
    tst: "TST",
    harga: "Rp1.500",
    tglL: "Tanggal Transfer",
    jamL: "Waktu",
    tgli: "Sabtu, 16 mei 2026",
    jami: "03:42",
    send: "Kirim resi",
    view: "Lihat Rincian"
}
const Pg = styled.main`min-height:100vh;display:grid; place-items:center; background:var(--code-bg);`;
const Sg = styled.section`position:relative;width:420px; border-radius:24px; padding:28px; border-radius:28; background:var(--bg); box-shadow:var(--shadow); &::before, &::after{content:" "; position:absolute;top:124px; width:40px; height:40px; background:var(--code-bg); transform:translateY(-50%); border-radius:999px;} &::before{left:-20px} &::after{right:-20px}`;
const Tk = styled.div`display:flex;justify-content:space-between; align-items:start; gap:20px;`;
const T1 = styled.div`text-align:left; h1{margin:0; font-size:30px; font-weight:300;} p{margin:6px 0 0 3px;font-size:18px; letter-spacing:1.2px; text-transform:uppercase;}`;
const B1 = styled.div`width:64px;height:64px;background:var(--accent); color:white; font-size:24px; border-radius:999px; display:grid; place-items:center; font-weight:600; box-shadow:var(--shadow);`;
const D1 = styled.div`margin:32px 0; border-top:2px dashed var(--text)`;
const Rp = styled.h2`margin:0; font-size:48px; font-weight:700; text-align:left;`;
const Na = styled.div`display:flex; justify-content:space-between; gap:20px; margin-top:32px;`;
const Wa = styled.div<{ align?: "left" | "right" }>`text-align: ${({ align }) => align || "left"}; span {display:block; font-size:20px;} strong{display:block; margin-top:4px; font-size:20px; font-weight:400; color:var(--text-h);}`;
const Bt = styled.div`display:grid; grid-template-columns: 1fr 1fr; gap:20px; margin-top:38px;`;
const Bnt = styled.button`padding:18px 16px; cursor:pointer; font-size:16px; border-radius:16px; color:var(--accent); border:2px solid var(--border); background:var(--bg); &:hover{font-weight:600; background:var(--accent); color:var(--bg);};`;
export default function App() {
    return (
        <>
            <Pg>
                <Sg>
                    <Tk>
                        <T1>
                            <h1>{content.warung}</h1>
                            <p>{content.kota}</p>
                        </T1>
                        <B1>{content.tst}</B1>
                    </Tk>
                    <D1></D1>
                    <Rp>
                        {content.harga}
                    </Rp>
                    <Na>
                        <Wa><span>{content.tglL}</span><strong>{content.tgli}</strong></Wa>
                        <Wa><span>{content.jamL}</span><strong>{content.jami}</strong></Wa>
                    </Na>
                    <Bt><Bnt>{content.send}</Bnt><Bnt>{content.view}</Bnt></Bt>
                </Sg>
            </Pg>
        </>
    );
}
