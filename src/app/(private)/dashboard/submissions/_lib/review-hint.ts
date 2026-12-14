// textos dos dialogs: admin tem o envio aprovado na hora, os demais vão para
// a fila de revisão (editar devolve o item para a fila)
const reviewHint = (canReview: boolean, isEditing: boolean) => {
  if (canReview) return 'As an admin, your submission is approved right away.'

  return isEditing
    ? 'Saving sends it back to the review queue.'
    : 'An admin reviews it before it goes public.'
}

const savedMessage = (item: string, canReview: boolean, isEditing: boolean) => {
  if (canReview) return `${item} saved.`

  return isEditing
    ? `${item} updated and sent for review.`
    : `${item} submitted for review.`
}

export { reviewHint, savedMessage }
