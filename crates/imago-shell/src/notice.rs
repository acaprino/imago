//! A notice on the desktop, for when the window is not in front: Windows' own, under the app's name.
//!
//! The library is Tauri's own (`tauri-winrt-notification`), the one the official notification plugin
//! stands on. The plugin is not used: it puts a script in every page, and a page of an app's server has
//! no permission for it. On other targets nothing is shown.

/// Shows `title` and `text` as a notice of the app `id`, which Windows calls `name`. `pressed` is called
/// when the person presses it while it is on the screen; one that went to the notification centre calls
/// nothing.
pub(crate) fn show(
    id: &str,
    name: &str,
    title: &str,
    text: &str,
    pressed: impl Fn() + Send + 'static,
) -> Result<(), String> {
    #[cfg(windows)]
    {
        use tauri_winrt_notification::Toast;
        win::register(id, name)?;
        Toast::new(id)
            .title(title)
            .text1(text)
            .on_activated(move |_| {
                pressed();
                Ok(())
            })
            .show()
            .map_err(|error| error.to_string())
    }
    #[cfg(not(windows))]
    {
        let _ = (id, name, title, text, pressed);
        Ok(())
    }
}

/// Where Windows reads what an app is called, for the person alone.
fn key_of(id: &str) -> String {
    format!("Software\\Classes\\AppUserModelId\\{id}")
}

#[cfg(windows)]
mod win {
    use std::io;
    use windows_sys::Win32::System::Registry::{RegSetKeyValueW, HKEY_CURRENT_USER, REG_SZ};

    fn wide(text: &str) -> Vec<u16> {
        text.encode_utf16().chain([0]).collect()
    }

    /// Windows shows the notices of the apps it knows. One that was not installed (a folder to unzip and
    /// run) has no shortcut that tells it: its name is written where Windows looks for the others.
    pub(super) fn register(id: &str, name: &str) -> Result<(), String> {
        let (key, value, data) = (wide(&super::key_of(id)), wide("DisplayName"), wide(name));
        let size = u32::try_from(data.len() * 2).map_err(|error| error.to_string())?;
        // SAFETY: the three strings end in a zero and outlive the call; `size` is the bytes of `data`.
        let code = unsafe {
            RegSetKeyValueW(
                HKEY_CURRENT_USER,
                key.as_ptr(),
                value.as_ptr(),
                REG_SZ,
                data.as_ptr().cast(),
                size,
            )
        };
        match code {
            0 => Ok(()),
            code => Err(io::Error::from_raw_os_error(code.cast_signed()).to_string()),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn an_app_has_a_key_of_its_own() {
        assert_eq!(
            key_of("dev.imago.demo"),
            r"Software\Classes\AppUserModelId\dev.imago.demo"
        );
    }
}
