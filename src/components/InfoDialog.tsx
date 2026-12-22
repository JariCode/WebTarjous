import { Modal } from './Modal';

interface InfoDialogProps {
  open: boolean;
  onClose: () => void;
}

export function InfoDialog({ open, onClose }: InfoDialogProps) {
  return (
    <Modal
      open={open}
      title="Tietoa ja tietosuoja"
      onClose={onClose}
      focusTitle
      actions={
        <button type="button" className="btn btn-primary pixel" onClick={onClose}>
          Sulje
        </button>
      }
    >
      <p>WebTarjous on ilmainen harrasteprojekti, jolla voi laatia tarjouksia verkkopalveluille.</p>
      <p>
        Tiedot tallentuvat vain tämän selaimen välilehteen ja poistuvat, kun suljet välilehden. Mitään ei lähetetä
        minnekään, ja PDF tehdään selaimessa. Myös lisäämäsi logo pysyy vain selaimessasi.
      </p>
      <p>Sovelluksessa ei ole kirjautumista, mainoksia eikä seurantaa.</p>
      <p>
        Sovellus vain laskee annetuilla tiedoilla. Käyttäjä vastaa tarjouksen sisällöstä, kuten hinnoista, ALV-kannoista
        ja niiden perusteista.
      </p>
      <p>
        Kysyttävää? Ota yhteyttä:{' '}
        <a href="https://jaricode.fi" target="_blank" rel="noopener noreferrer">
          jaricode.fi
        </a>
      </p>
    </Modal>
  );
}
