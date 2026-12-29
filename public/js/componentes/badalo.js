/** Agenda as batidas de um sino nos quadros em que ele vira. Tocar de novo cancela as que faltavam.
    batidas: [{ quadro, forca }] */
export const criaBadalo = (batidas, fps, aoBater) => {
  let esperas = [];
  return () => {
    esperas.forEach(clearTimeout);
    esperas = batidas.map(({ quadro, forca }) => setTimeout(() => aoBater(forca), (quadro / fps) * 1000));
  };
};
