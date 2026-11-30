export const likeCount = (publication) => publication?.likeCount ?? publication?.likedBy?.length ?? 0
export const enrollmentCount = (publication) => publication?.enrollmentCount ?? publication?.enrolledBy?.length ?? 0
export const interestCount = (publication) => publication?.interestCount ?? publication?.interestedBy?.length ?? 0
export const commentCount = (publication) => publication?.commentCount ?? publication?.comments?.length ?? 0

export const isLikedBy = (publication, userId) => publication?.liked ?? Boolean(userId && publication?.likedBy?.includes(userId))
export const isEnrolledBy = (publication, userId) => publication?.enrolled ?? Boolean(userId && publication?.enrolledBy?.includes(userId))
export const isInterestedBy = (publication, userId) => publication?.interested ?? Boolean(userId && publication?.interestedBy?.includes(userId))
export const isParticipating = (publication, userId) => isEnrolledBy(publication, userId) || isInterestedBy(publication, userId)
