use image::codecs::jpeg::JpegEncoder;
use image::imageops::FilterType;
use image::{DynamicImage, ExtendedColorType, Rgb, RgbImage};
use wasm_bindgen::prelude::*;

/// Default maximum width in pixels (NFR-21).
pub const DEFAULT_MAX_WIDTH: u32 = 1600;
/// Default maximum output size in bytes (<500 KB strict target, NFR-21).
pub const DEFAULT_MAX_BYTES: usize = 500_000;

const INITIAL_QUALITY: u8 = 85;
const MIN_QUALITY: u8 = 20;
const QUALITY_STEP: u8 = 10;
const MIN_DOWNSCALE_WIDTH: u32 = 240;
const MAX_DOWNSCALE_PASSES: u8 = 4;

/// Flattens an image with an alpha channel onto a solid white RGB background
/// so transparent avatars/logos do not turn black when encoded as JPEG.
fn to_opaque_rgb(img: &DynamicImage) -> RgbImage {
    if !img.color().has_alpha() {
        return img.to_rgb8();
    }

    let rgba = img.to_rgba8();
    let (width, height) = rgba.dimensions();
    RgbImage::from_fn(width, height, |x, y| {
        let pixel = rgba.get_pixel(x, y);
        let alpha = u16::from(pixel[3]);
        let inv_alpha = 255 - alpha;
        let r = ((u16::from(pixel[0]) * alpha + 255 * inv_alpha) / 255) as u8;
        let g = ((u16::from(pixel[1]) * alpha + 255 * inv_alpha) / 255) as u8;
        let b = ((u16::from(pixel[2]) * alpha + 255 * inv_alpha) / 255) as u8;
        Rgb([r, g, b])
    })
}

fn encode_jpeg(rgb: &RgbImage, quality: u8) -> Result<Vec<u8>, String> {
    let mut buf: Vec<u8> = Vec::new();
    let mut encoder = JpegEncoder::new_with_quality(&mut buf, quality);
    encoder
        .encode(rgb.as_raw(), rgb.width(), rgb.height(), ExtendedColorType::Rgb8)
        .map_err(|err| format!("JPEG encoding failed: {err}"))?;
    Ok(buf)
}

/// Core pure-Rust compression routine:
/// 1. Decodes input image bytes (JPEG, PNG, WebP, GIF, BMP).
/// 2. Resizes proportionally down to at most `max_width` pixels wide.
/// 3. Iteratively compresses as JPEG from quality 85 down to 20 (step 10)
///    to fit strictly below `max_bytes`.
/// 4. If still over `max_bytes` at minimum quality, downscales by 80% up to
///    4 passes (never below 240px wide).
pub fn compress_image_bytes(
    input: &[u8],
    max_width: u32,
    max_bytes: usize,
) -> Result<Vec<u8>, String> {
    if input.is_empty() {
        return Err("Image input is empty".to_string());
    }

    let target_width = if max_width == 0 {
        DEFAULT_MAX_WIDTH
    } else {
        max_width
    };
    let target_bytes = if max_bytes == 0 {
        DEFAULT_MAX_BYTES
    } else {
        max_bytes
    };

    let decoded =
        image::load_from_memory(input).map_err(|err| format!("Failed to decode image: {err}"))?;

    let mut current = if decoded.width() > target_width {
        let ratio = f64::from(target_width) / f64::from(decoded.width());
        let new_height = (f64::from(decoded.height()) * ratio).round().max(1.0) as u32;
        decoded.resize_exact(target_width, new_height, FilterType::Lanczos3)
    } else {
        decoded
    };

    let mut rgb = to_opaque_rgb(&current);
    let mut quality = INITIAL_QUALITY;
    let mut best: Vec<u8>;

    loop {
        best = encode_jpeg(&rgb, quality)?;
        if best.len() < target_bytes || quality <= MIN_QUALITY {
            break;
        }
        quality = quality.saturating_sub(QUALITY_STEP).max(MIN_QUALITY);
    }

    let mut passes = 0u8;
    while best.len() >= target_bytes
        && passes < MAX_DOWNSCALE_PASSES
        && current.width() > MIN_DOWNSCALE_WIDTH
    {
        let next_width = ((f64::from(current.width()) * 0.8).round() as u32)
            .max(MIN_DOWNSCALE_WIDTH);
        let ratio = f64::from(next_width) / f64::from(current.width());
        let next_height = (f64::from(current.height()) * ratio).round().max(1.0) as u32;
        current = current.resize_exact(next_width, next_height, FilterType::Lanczos3);
        rgb = to_opaque_rgb(&current);
        best = encode_jpeg(&rgb, MIN_QUALITY)?;
        passes += 1;
    }

    Ok(best)
}

/// WebAssembly entrypoint exported via `wasm-bindgen`.
/// Resizes the image to at most `max_width` pixels wide (default 1600) and
/// iteratively compresses it to JPEG targeting strictly less than `max_bytes`
/// (default 500,000 bytes).
#[wasm_bindgen]
pub fn compress_image(input: &[u8], max_width: u32, max_bytes: usize) -> Result<Vec<u8>, JsValue> {
    compress_image_bytes(input, max_width, max_bytes).map_err(|err| JsValue::from_str(&err))
}

#[cfg(test)]
mod tests {
    use super::*;
    use image::ImageFormat;
    use std::io::Cursor;

    fn make_png(width: u32, height: u32) -> Vec<u8> {
        let img = RgbImage::from_fn(width, height, |x, y| {
            Rgb([
                ((x * 13) % 256) as u8,
                ((y * 17) % 256) as u8,
                (((x + y) * 7) % 256) as u8,
            ])
        });
        let mut bytes = Vec::new();
        DynamicImage::ImageRgb8(img)
            .write_to(&mut Cursor::new(&mut bytes), ImageFormat::Png)
            .expect("encode test PNG");
        bytes
    }

    #[test]
    fn resizes_wide_image_to_max_width_and_outputs_jpeg() {
        let input = make_png(2400, 1200);
        let output = compress_image_bytes(&input, DEFAULT_MAX_WIDTH, DEFAULT_MAX_BYTES)
            .expect("compression should succeed");

        assert!(output.len() < DEFAULT_MAX_BYTES);
        let decoded = image::load_from_memory(&output).expect("output should be valid JPEG");
        assert_eq!(decoded.width(), DEFAULT_MAX_WIDTH);
        assert_eq!(decoded.height(), 800);
    }

    #[test]
    fn rejects_empty_input() {
        let err = compress_image_bytes(&[], DEFAULT_MAX_WIDTH, DEFAULT_MAX_BYTES)
            .expect_err("empty bytes must fail");
        assert!(err.contains("empty"));
    }
}
