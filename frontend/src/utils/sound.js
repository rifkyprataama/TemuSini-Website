// frontend/src/utils/sound.js

export const playSuccessSound = () => {
    // Menggunakan suara 'ding' standar yang ringan
    const audio = new Audio("https://actions.google.com/sounds/v1/cartoon/pop.ogg");
    audio.volume = 0.5;
    audio.play().catch(e => console.log("Audio play blocked by browser policy"));
};

export const playNotificationSound = () => {
    const audio = new Audio("https://actions.google.com/sounds/v1/science_fiction/hum_2.ogg");
    audio.volume = 0.3;
    audio.play().catch(e => console.log("Audio play blocked"));
};