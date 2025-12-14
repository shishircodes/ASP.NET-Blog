import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import type { CreatePostInput } from "@/api/posts"
import { TiptapEditor } from "./tiptap-editor"
import { useNavigate } from "@tanstack/react-router"
import { Switch } from "./ui/switch"

type CreatePostFormProps = {
    onSubmit: (values: CreatePostInput) => void
    initialValues: CreatePostInput
    isLoading?: boolean
    mode: 'create' | 'edit'
    errorMessage?: string
}

export function PostForm({
    onSubmit,
    isLoading,
    errorMessage,
    initialValues,
    mode
}: CreatePostFormProps) {

    const navigate = useNavigate()

    if (!initialValues) return <div>Loading!!</div>

    const [values, setValues] = useState<CreatePostInput>({
        title: initialValues.title,
        content: initialValues.content,
        isPublished: initialValues.isPublished
      })

      const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setValues((prev) => ({ ...prev, [name]: value }))
  }

  const handleContentChange = (html: string) => {
    setValues((prev) => ({ ...prev, content: html }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(values)
  }
  return (
    <div className="w-full">
      <form onSubmit={handleSubmit}>
        <FieldGroup>
          <FieldSet>
            <FieldLegend>{mode === 'create' ? 'Create Post' : 'Edit Post'}</FieldLegend>
            <FieldDescription>
              {mode === 'create' ? 'You are creaking a new blog post' : 'You are editing a blog post'}
            </FieldDescription>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="title">
                  Title
                </FieldLabel>
                <Input
                  name="title"
                  value={values.title}
                  onChange={handleChange}
                  placeholder="your title goes here"
                  required
                />
              </Field>
            </FieldGroup>
          </FieldSet>
          <FieldSeparator />
          <FieldSet>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="content">
                  Content
                </FieldLabel>
                {/* <Textarea
                  name="content"
                  value={values.content}
                onChange={handleChange}
                  placeholder="write your post content here...."
                  className="resize-none"
                  required
                /> */}
                <TiptapEditor value={values.content} onChange={handleContentChange}/>
              </Field>
            </FieldGroup>
          </FieldSet>
          <FieldSet>
            <FieldLegend>Publish?</FieldLegend>
            <FieldDescription>
              Do you want to publish this post?
            </FieldDescription>
            <FieldGroup>
              <Field orientation="horizontal">
                <Switch
                  name="isPublished"
                  checked={values.isPublished}
                    onCheckedChange={(checked) =>
                        setValues((prev) => ({
                        ...prev,
                        isPublished: checked,
                        }))
                    }
                />
                
                <FieldLabel
                  htmlFor="publish"
                  className="font-normal"
                >
                  Yes
                </FieldLabel>
              </Field>
            </FieldGroup>
          </FieldSet>
          {errorMessage && (
                  <p className="text-red-600 text-sm">{errorMessage}</p>
            )}
          <Field orientation="horizontal">
            <Button type="submit" disabled={isLoading} className='cursor-pointer'>{mode === 'create' ? 'Create' : 'Save changes'}</Button>
            <Button variant="outline" type="button" className='cursor-pointer' onClick={() => navigate({to:'/dashboard/posts'})}>
              Cancel
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </div>
  )
}
