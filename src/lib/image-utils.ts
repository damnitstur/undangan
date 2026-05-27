/**
 * Mengonversi berkas gambar (JPEG, PNG, dll.) menjadi format WebP di browser
 * sebelum diunggah ke server/S3 untuk menghemat bandwidth dan memori.
 */
export async function convertToWebP(file: File, quality = 0.8): Promise<Blob> {
  return new Promise((resolve, reject) => {
    // Jika browser tidak mendukung FileReader atau Canvas, langsung kembalikan file asli
    if (typeof window === "undefined" || !window.FileReader || !document.createElement) {
      resolve(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement("canvas");
          
          // Membatasi lebar/tinggi maksimum gambar (misal maks 1920px untuk optimasi halaman web)
          const MAX_WIDTH = 1920;
          const MAX_HEIGHT = 1920;
          let width = img.width;
          let height = img.height;

          if (width > MAX_WIDTH || height > MAX_HEIGHT) {
            if (width > height) {
              height = Math.round((height * MAX_WIDTH) / width);
              width = MAX_WIDTH;
            } else {
              width = Math.round((width * MAX_HEIGHT) / height);
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext("2d");
          if (!ctx) {
            resolve(file); // fallback ke file asli jika context canvas gagal
            return;
          }

          ctx.drawImage(img, 0, 0, width, height);
          
          canvas.toBlob(
            (blob) => {
              if (blob) {
                resolve(blob);
              } else {
                resolve(file); // fallback ke file asli jika toBlob gagal
              }
            },
            "image/webp",
            quality
          );
        } catch (err) {
          console.error("Gagal melakukan konversi Canvas ke WebP:", err);
          resolve(file); // fallback ke file asli jika terjadi error canvas
        }
      };
      
      img.onerror = () => {
        reject(new Error("Gagal membaca gambar sebagai objek image"));
      };
      
      img.src = event.target?.result as string;
    };
    
    reader.onerror = () => {
      reject(new Error("Gagal membaca file gambar"));
    };
    
    reader.readAsDataURL(file);
  });
}
